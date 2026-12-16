import ClientPage from "./ClientPage";

export function generateStaticParams() {
  return [
    { id: "programadores-angola" },
    { id: "design-identidade" },
    { id: "jovens-empreendedores" },
    { id: "criadores-video" },
    { id: "beatmakers" },
  ];
}

export default function Page() {
  return <ClientPage />;
}
