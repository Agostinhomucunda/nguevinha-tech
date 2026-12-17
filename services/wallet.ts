import { supabase } from "@/lib/supabase/client";
import { demoGet, demoSet, uid, wait } from "@/lib/demoDb";

export type AwardStatus = "disponivel" | "levantamento_pendente" | "pago" | "bloqueado";
export type WithdrawalStatus = "pendente" | "pago" | "rejeitado";
export type PaymentMethod = "paypay_ao" | "multicaixa_express";
export interface PrizeAward { id: string; userId: string; challengeId?: string; title: string; place?: number; amount: number; payoutStatus: AwardStatus; createdAt: string; challengeTitle?: string }
export interface Withdrawal { id: string; userId: string; awardId: string; amount: number; method: PaymentMethod; accountDetails: { holder: string; account: string }; status: WithdrawalStatus; requestedAt: string; paidAt?: string; adminNote?: string; awardTitle?: string; userName?: string; userEmail?: string }

const awardFromRow = (r: any): PrizeAward => ({ id: r.id, userId: r.user_id, challengeId: r.challenge_id ?? undefined, title: r.title, place: r.place ?? undefined, amount: Number(r.amount ?? 0), payoutStatus: r.payout_status ?? "disponivel", createdAt: r.created_at, challengeTitle: r.challenges?.title });
const withdrawalFromRow = (r: any): Withdrawal => ({ id: r.id, userId: r.user_id, awardId: r.award_id, amount: Number(r.amount), method: r.method, accountDetails: r.account_details ?? { holder: "", account: "" }, status: r.status, requestedAt: r.requested_at, paidAt: r.paid_at ?? undefined, adminNote: r.admin_note ?? undefined, awardTitle: r.awards?.title, userName: r.profiles?.full_name, userEmail: r.profiles?.email });

export async function listWallet(userId: string) {
  if (!supabase) return { awards: demoGet<PrizeAward[]>(`wallet-awards:${userId}`, []), withdrawals: demoGet<Withdrawal[]>(`wallet-withdrawals:${userId}`, []) };
  const [a, w] = await Promise.all([
    supabase.from("awards").select("id,user_id,challenge_id,title,place,amount,payout_status,created_at,challenges(title)").eq("user_id", userId).order("created_at", { ascending: false }),
    supabase.from("withdrawal_requests").select("id,user_id,award_id,amount,method,account_details,status,requested_at,paid_at,admin_note,awards(title)").eq("user_id", userId).order("requested_at", { ascending: false }),
  ]);
  if (a.error) throw new Error(a.error.message); if (w.error) throw new Error(w.error.message);
  return { awards: (a.data ?? []).map(awardFromRow), withdrawals: (w.data ?? []).map(withdrawalFromRow) };
}

async function keywordHash(keyword: string) {
  const bytes = new TextEncoder().encode(keyword.trim());
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function requestWithdrawal(userId: string, awardId: string, keyword: string, method: PaymentMethod, accountDetails: { holder: string; account: string }) {
  if (!keyword.trim() || !accountDetails.holder.trim() || !accountDetails.account.trim()) throw new Error("Preenche a palavra-chave e os dados do titular.");
  if (!supabase) {
    const awards = demoGet<PrizeAward[]>(`wallet-awards:${userId}`, []); const award = awards.find((a) => a.id === awardId);
    if (!award || award.payoutStatus !== "disponivel") throw new Error("Prémio indisponível para levantamento.");
    const w: Withdrawal = { id: uid("withdrawal"), userId, awardId, amount: award.amount, method, accountDetails, status: "pendente", requestedAt: new Date().toISOString(), awardTitle: award.title };
    demoSet(`wallet-withdrawals:${userId}`, [w, ...demoGet<Withdrawal[]>(`wallet-withdrawals:${userId}`, [])]);
    demoSet(`wallet-awards:${userId}`, awards.map((a) => a.id === awardId ? { ...a, payoutStatus: "levantamento_pendente" } : a));
    await wait(250); return w;
  }
  const hash = await keywordHash(keyword);
  const { data, error } = await supabase.rpc("request_prize_withdrawal", { p_award_id: awardId, p_keyword_hash: hash, p_method: method, p_account_details: accountDetails });
  if (error) throw new Error(error.message);
  return withdrawalFromRow(data);
}

export async function listAllWithdrawals() {
  if (!supabase) return demoGet<Withdrawal[]>("admin-withdrawals", []);
  const { data, error } = await supabase.from("withdrawal_requests").select("id,user_id,award_id,amount,method,account_details,status,requested_at,paid_at,admin_note,awards(title),profiles!withdrawal_requests_user_id_fkey(full_name)").order("requested_at", { ascending: false });
  if (error) throw new Error(error.message); return (data ?? []).map(withdrawalFromRow);
}

export async function updateWithdrawal(id: string, status: "pago" | "rejeitado", note?: string) {
  if (!supabase) {
    const rows = demoGet<Withdrawal[]>("admin-withdrawals", []); const next = rows.map((w) => w.id === id ? { ...w, status, adminNote: note, paidAt: status === "pago" ? new Date().toISOString() : undefined } : w); demoSet("admin-withdrawals", next);
    for (const w of rows.filter((r) => r.id === id)) { const awards = demoGet<PrizeAward[]>(`wallet-awards:${w.userId}`, []); demoSet(`wallet-awards:${w.userId}`, awards.map((a) => a.id === w.awardId ? { ...a, payoutStatus: status === "pago" ? "pago" : "disponivel" } : a)); demoSet(`wallet-withdrawals:${w.userId}`, demoGet<Withdrawal[]>(`wallet-withdrawals:${w.userId}`, []).map((x) => x.id === id ? { ...x, status, adminNote: note } : x)); }
    return next.find((w) => w.id === id);
  }
  const { data, error } = await supabase.rpc("mark_withdrawal_paid", { p_withdrawal_id: id, p_status: status, p_note: note ?? null });
  if (error) throw new Error(error.message); return withdrawalFromRow(data);
}

export async function grantAward(input: { userId: string; challengeId?: string; title: string; place: number; amount: number }) {
  if (!input.userId || !input.title.trim() || input.amount <= 0) throw new Error("Indica o utilizador, o título e um valor válido.");
  if (!supabase) {
    const award: PrizeAward = { id: uid("award"), userId: input.userId, challengeId: input.challengeId, title: input.title.trim(), place: input.place, amount: input.amount, payoutStatus: "disponivel", createdAt: new Date().toISOString() };
    demoSet(`wallet-awards:${input.userId}`, [award, ...demoGet<PrizeAward[]>(`wallet-awards:${input.userId}`, [])]); return award;
  }
  const { data, error } = await supabase.from("awards").insert({ user_id: input.userId, challenge_id: input.challengeId || null, title: input.title.trim(), place: input.place, amount: input.amount, payout_status: "disponivel" }).select("id,user_id,challenge_id,title,place,amount,payout_status,created_at").single();
  if (error) throw new Error(error.message); return awardFromRow(data);
}
