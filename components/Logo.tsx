import Link from "next/link";
import { publicPath } from "@/lib/paths";

export function Logo({ dark = false, className = "h-8 w-auto" }: { dark?: boolean; className?: string }) {
  return (
    <Link href="/" aria-label="NguevinhaTech — página inicial" className="inline-flex items-center">
      <img src={publicPath(dark ? "/assets/marca/nguevinhatech-logo-escuro.svg" : "/assets/marca/nguevinhatech-logo.svg")} alt="NguevinhaTech" className={className} />
    </Link>
  );
}
