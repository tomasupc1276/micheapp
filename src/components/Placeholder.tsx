import { Hammer } from "lucide-react";

/** Aviso temporal para pantallas que todavía no se construyen. */
export default function Placeholder({ texto }: { texto: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-16 text-center">
      <Hammer className="size-8 text-primary" />
      <p className="text-sm text-muted">{texto}</p>
    </div>
  );
}
