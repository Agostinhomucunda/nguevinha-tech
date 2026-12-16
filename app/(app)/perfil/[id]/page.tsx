import ClientPage from "./ClientPage";

export function generateStaticParams() {
  return [
    { id: "ana-mendes" },
    { id: "carlos-junior" },
    { id: "maria-sebastiao" },
    { id: "paulo-gomes" },
    { id: "rita-costa" },
    { id: "nuno-batista" },
    { id: "luisa-pedro" },
    { id: "bruno-dias" },
  ];
}

export default function Page() {
  return <ClientPage />;
}
