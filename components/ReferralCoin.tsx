import Link from "next/link";
import { publicPath } from "@/lib/paths";

export function ReferralCoin() {
  return (
    <Link href="/convites" aria-label="Abrir carteira de convites" className="referral-coin group absolute right-2 top-2 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-[#f7dd83]/70 bg-[#3a1a68]/70 shadow-[0_0_22px_rgba(244,185,0,.45)] backdrop-blur-sm sm:right-4 sm:top-3 sm:h-14 sm:w-14">
      <span className="absolute inset-0 rounded-full border border-[#ffe69a]/40" aria-hidden="true" />
      <img src={publicPath("/assets/referrals/coin.png")} alt="" aria-hidden="true" className="referral-coin-image mix-blend-multiply" />
      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-[#f4b900] px-1.5 py-0.5 text-[8px] font-bold text-brand-deep shadow-sm">+ ganhar</span>
    </Link>
  );
}
