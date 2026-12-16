"use client";
import { useEffect, useRef, useState } from "react";
import { UploadCloud, X } from "lucide-react";
import { Mascot } from "@/components/Mascot";
import { Button, Card, Checkbox, Input, Modal, Spinner, Textarea } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { ChallengeGate, Crumbs } from "@/features/challenges/ChallengeGate";
import { useAuth } from "@/lib/auth";
import { demoGet, demoSet } from "@/lib/demoDb";
import { formatDate, isOpenForSubmission } from "@/lib/domain";
import { MAX_FILE_MB, validateFile, validateSubmission, type Errors } from "@/lib/validation";
import { getParticipation, submitWork } from "@/services/challenges";
import { useAsync } from "@/lib/useAsync";
import type { Challenge, Submission } from "@/types";

function Submit({ c }: { c: Challenge }) {
  const { user } = useAuth();
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const draftKey = `submission-draft:${user?.id ?? "anon"}:${c.id}`;
  const [f, setF] = useState(() => demoGet(draftKey, { title: "", description: "", repo: "", platform: "", declare: false }));
  const [previewUrls, setPreviewUrls] = useState<Record<string,string>>({});
  useEffect(() => { demoSet(draftKey, f); }, [draftKey, f]);
  const [files, setFiles] = useState<File[]>([]);
  useEffect(() => { const urls: Record<string,string> = {}; files.forEach((file) => { if (file.type.startsWith("image/")) urls[`${file.name}:${file.size}`] = URL.createObjectURL(file); }); setPreviewUrls(urls); return () => Object.values(urls).forEach(URL.revokeObjectURL); }, [files]);
  const [fileErr, setFileErr] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [confirm, setConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState<Submission | null>(null);
  const [apiErr, setApiErr] = useState("");
  const { data: participation, loading: checkingParticipation } = useAsync(() => user ? getParticipation(user.id, c.id) : Promise.resolve(null), [user?.id, c.id]);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const ok: File[] = []; let bad = "";
    Array.from(list).forEach((x) => { const e = validateFile(x); if (e) bad = e; else ok.push(x); });
    setFileErr(bad); setFiles((p) => [...p, ...ok]);
  };
  function review() {
    const v = validateSubmission({ title: f.title, description: f.description, links: [f.repo, f.platform], filesCount: files.length, declare: f.declare });
    setErrors(v); if (Object.keys(v).length === 0) setConfirm(true);
  }
  async function send() {
    if (!user) return;
    setLoading(true); setApiErr("");
    try { const s = await submitWork(user.id, c, { title: f.title, description: f.description, links: [f.repo, f.platform], files }); setReceipt(s); setConfirm(false); demoSet(draftKey, { title: "", description: "", repo: "", platform: "", declare: false }); toast("Trabalho submetido!"); }
    catch (e) { setApiErr(e instanceof Error ? e.message : "Falha no envio."); toast("Não foi possível submeter.", "error"); setConfirm(false); }
    finally { setLoading(false); }
  }

  if (!isOpenForSubmission(c)) return <Card className="text-center"><h1 className="font-bold text-brand-dark">Submissões fechadas</h1><p className="mt-1 text-sm text-muted">O prazo terminou ou o desafio não está aberto.</p><Button href={`/desafios/${c.id}`} className="mt-3" variant="outline">Voltar</Button></Card>;
  if (checkingParticipation) return <Spinner label="A verificar inscrição…" />;
  if (!participation) return <Card className="mx-auto max-w-lg text-center"><h1 className="font-bold text-brand-dark">Inscrição necessária</h1><p className="mt-2 text-sm text-muted">Para enviar um trabalho, primeiro tens de estar inscrito neste desafio.</p><Button href={`/desafios/${c.id}/participar`} className="mt-4" variant="gold">Inscrever-me</Button></Card>;
  if (receipt) return (
    <Card className="mx-auto max-w-lg text-center"><Mascot pose="celebrando" className="mx-auto h-40 w-auto" /><h1 className="mt-3 text-2xl font-bold text-brand-dark">Trabalho submetido!</h1>
      <dl className="mt-3 space-y-1 text-sm"><div>Comprovativo: <strong>{receipt.id.toUpperCase()}</strong></div><div>Versão: <strong>{receipt.version}</strong></div><div>Data: {new Date(receipt.submittedAt).toLocaleString("pt-AO")}</div></dl>
      <p className="mt-2 text-xs text-muted">Podes editar até {formatDate(c.deadline)}; cada alteração cria uma nova versão.</p>
      <div className="mt-4 flex justify-center gap-2"><Button href="/participacoes" variant="gold">Minhas participações</Button><Button variant="outline" onClick={() => { setReceipt(null); setFiles([]); }}>Nova versão</Button></div></Card>
  );
  return (
    <>
      <Crumbs items={[["Desafios", "/desafios"], [c.title, `/desafios/${c.id}`], ["Submeter"]]} />
      <h1 className="mb-4 text-2xl font-bold text-brand-dark">Enviar trabalho</h1><ol aria-label="Passos da submissão" className="sticky top-0 z-30 mb-4 flex items-center gap-2 rounded-xl border border-line bg-white/95 p-3 text-xs shadow-sm backdrop-blur sm:text-sm"><li aria-current="step" className="font-semibold text-brand">1. Preencher</li><li className="text-muted">→ 2. Rever</li><li className="text-muted">→ 3. Enviar</li><li className="ml-auto text-[10px] text-muted">Rascunho automático</li></ol>
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <Card className="space-y-4">
          <Input label="Título do projeto" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} error={errors.title} />
          <Textarea label="Descrição e explicação da solução" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} error={errors.description} />
          <div>
            <p className="mb-1 text-sm font-medium">Ficheiros</p>
            <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }} className="rounded-xl border-2 border-dashed border-brand/40 bg-brand-soft p-6 text-center">
              <UploadCloud className="mx-auto h-8 w-8 text-brand" /><p className="mt-1 text-sm">Arrasta ficheiros ou</p>
              <Button variant="outline" size="sm" className="mt-2" onClick={() => inputRef.current?.click()}>Escolher do dispositivo</Button>
              <input ref={inputRef} type="file" multiple hidden onChange={(e) => addFiles(e.target.files)} aria-label="Escolher ficheiros" />
              <p className="mt-2 text-xs text-muted">PDF, PNG, JPG, WEBP, ZIP, MP4 · até {MAX_FILE_MB} MB cada</p>
            </div>
            {files.length > 0 && <p className="mt-2 text-xs text-muted" role="status">Rascunho guardado automaticamente neste dispositivo.</p>}
            {(fileErr || errors.files) && <p role="alert" className="mt-1 text-xs text-bad">{fileErr || errors.files}</p>}
            <ul className="mt-2 space-y-1">{files.map((x, i) => <li key={x.name + i} className="flex items-center justify-between rounded-lg border border-line px-3 py-1.5 text-sm"><span className="flex min-w-0 items-center gap-2">{previewUrls[`${x.name}:${x.size}`] && <img src={previewUrls[`${x.name}:${x.size}`]} alt={`Pré-visualização de ${x.name}`} className="h-10 w-10 rounded object-cover" />}<span className="truncate">{x.name} <span className="text-xs text-muted">({Math.ceil(x.size / 1024)} KB)</span></span></span><button aria-label={`Remover ${x.name}`} onClick={() => setFiles(files.filter((_, j) => j !== i))}><X className="h-4 w-4" /></button></li>)}</ul>
          </div>
          <Input label="Link do repositório (opcional)" placeholder="https://github.com/…" value={f.repo} onChange={(e) => setF({ ...f, repo: e.target.value })} error={errors.links} />
          <Input label="Link da plataforma ou demo (opcional)" placeholder="https://…" value={f.platform} onChange={(e) => setF({ ...f, platform: e.target.value })} />
          <Checkbox checked={f.declare} onChange={(e) => setF({ ...f, declare: e.target.checked })} error={errors.declare} label="Declaro que o trabalho é original e que respeito as regras do desafio." />
          <p className="rounded-lg bg-brand-soft p-3 text-xs text-muted">A autorização para publicação na biblioteca ainda não é registada no sistema. Se o trabalho for premiado, a organização pedirá consentimento antes de o publicar.</p>
          {apiErr && <p role="alert" className="rounded-lg bg-[#FBE3E5] p-2 text-sm text-bad">{apiErr}</p>}
          <div className="flex justify-end"><Button variant="gold" onClick={review}>Rever e enviar</Button></div>
        </Card>
        <aside className="space-y-4"><Card><h2 className="font-semibold">Recibo da submissão</h2><p className="mt-1 text-xs text-muted">Prazo: {formatDate(c.deadline)}</p><p className="text-xs text-muted">Formatos aceites: PDF, imagens, ZIP, vídeo.</p></Card><Card className="flex items-center gap-3 bg-brand-soft"><Mascot pose="vitoria" className="h-24 w-auto" /><p className="text-sm">Boa sorte!</p></Card></aside>
      </div>
      <Modal open={confirm} onClose={() => !loading && setConfirm(false)} title="Confirmar envio">
        <p className="text-sm">Vais enviar “{f.title}” com {files.length} ficheiro(s). Podes enviar novas versões até ao prazo.</p>
        {loading && <p role="status" className="my-3 text-sm text-muted">A enviar e a registar os ficheiros. Mantém esta janela aberta.</p>}
        <div className="mt-4 flex justify-end gap-2"><Button variant="outline" disabled={loading} onClick={() => setConfirm(false)}>Cancelar</Button><Button variant="gold" loading={loading} onClick={send}>Enviar agora</Button></div>
      </Modal>
    </>
  );
}
export default function Page() { return <ChallengeGate>{(c) => <Submit c={c} />}</ChallengeGate>; }
