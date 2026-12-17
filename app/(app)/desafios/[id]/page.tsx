import ClientPage from "./ClientPage";

export function generateStaticParams() {
  return [
    { id: "app-bairro" },
    { id: "identidade-visual" },
    { id: "video-30s" },
    { id: "ideia-negocio" },
    { id: "beat-semtitulo" },
    { id: "ciencia-3min" },
    { id: "fotografia-bairro" },
    { id: "robotica-escolar" },
  ];
}

export default function Page() {
  return <ClientPage />;
}
