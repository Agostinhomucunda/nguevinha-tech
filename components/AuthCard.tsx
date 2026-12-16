import type { ReactNode } from "react";
import { Mascot, type Pose } from "./Mascot";
import { Card } from "./ui";

export function AuthCard({ title, subtitle, children, pose = "apontando" }: { title: string; subtitle?: string; children: ReactNode; pose?: Pose }) {
  return (
    <div className="mx-auto grid max-w-5xl items-center gap-8 px-4 py-12 md:grid-cols-[1fr_320px]">
      <Card className="p-7">
        <h1 className="text-2xl font-bold text-brand-dark">{title}</h1>
        {subtitle && <p className="mt-1 mb-5 text-sm text-muted">{subtitle}</p>}
        {children}
      </Card>
      <div className="hidden justify-center md:flex"><Mascot pose={pose} className="h-72 w-auto" /></div>
    </div>
  );
}
