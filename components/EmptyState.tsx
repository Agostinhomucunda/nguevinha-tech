import type { ReactNode } from "react";
import { Mascot, type Pose } from "./Mascot";
import { Card, Button } from "./ui";

export function EmptyState({ title, text, pose = "pensando", action }: { title: string; text?: string; pose?: Pose; action?: ReactNode }) {
  return (
    <Card className="flex flex-col items-center py-8 text-center">
      <Mascot pose={pose} className="h-28 w-auto" />
      <h3 className="mt-3 font-semibold text-brand-dark">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action ? <div className="mt-4">{action}</div> : <Button href="/desafios" variant="outline" size="sm" className="mt-4">Explorar desafios</Button>}
    </Card>
  );
}
