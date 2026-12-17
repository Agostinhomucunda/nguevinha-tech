export type Pose = "corpo-inteiro" | "apontando" | "celular" | "pensando" | "vitoria" | "surpresa" | "trofeu" | "laptop" | "apresentando" | "ideia" | "bracos-cruzados" | "celebrando" | "megafone" | "tablet" | "joinha";
import { publicPath } from "@/lib/paths";

const alts: Record<Pose, string> = {
  "corpo-inteiro": "Mascote da NguevinhaTech a fazer joinha", apontando: "Mascote a apontar para ti", celular: "Mascote a mostrar a app no telemóvel",
  pensando: "Mascote a pensar", vitoria: "Mascote a celebrar com os punhos", surpresa: "Mascote surpreendida", trofeu: "Mascote a segurar um troféu",
  laptop: "Mascote a trabalhar no portátil", apresentando: "Mascote a apresentar", ideia: "Mascote com uma ideia", "bracos-cruzados": "Mascote de braços cruzados",
  celebrando: "Mascote a celebrar", megafone: "Mascote com megafone", tablet: "Mascote com tablet", joinha: "Mascote a fazer sinal de contacto",
};

/** A mascote só aparece em locais de apoio (boas-vindas, vazios, ajuda, destaque, submissão, vencedores). */
export function Mascot({ pose, className = "h-40 w-auto" }: { pose: Pose; className?: string }) {
  return <img src={publicPath(`/assets/mascote/${pose}.webp`)} alt={alts[pose]} className={`${className} select-none object-contain`} loading="lazy" draggable={false} />;
}
