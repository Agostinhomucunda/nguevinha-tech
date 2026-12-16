import { AuthGuard } from "@/components/layout/AuthGuard";
import { DemoBanner } from "@/components/layout/DemoBanner";
import { Footer } from "@/components/layout/Footer";
import { NavBar } from "@/components/layout/NavBar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <DemoBanner />
      <NavBar />
      <main id="conteudo" className="mx-auto min-h-[70vh] max-w-7xl px-4 py-8 pb-24 motion-safe:animate-section-in lg:pb-8"><AuthGuard>{children}</AuthGuard></main>
      <Footer />
    </>
  );
}
