import { DemoBanner } from "@/components/layout/DemoBanner";
import { Footer } from "@/components/layout/Footer";
import { NavBar } from "@/components/layout/NavBar";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (<><DemoBanner /><NavBar /><main id="conteudo">{children}</main><Footer /></>);
}
