import type { LucideIcon } from "lucide-react";

/**
 * Tarjeta de métrica para el dashboard.
 * Muestra un ícono, una etiqueta, un valor grande y un detalle opcional.
 */
export default function StatCard({
  icon: Icon,
  label,
  valor,
  detalle,
  color = "primary",
}: {
  icon: LucideIcon;
  label: string;
  valor: string;
  detalle?: string;
  color?: "primary" | "ok" | "warn" | "danger";
}) {
  const colorClasses = {
    primary: "bg-primary-soft text-primary",
    ok: "bg-ok/15 text-ok",
    warn: "bg-warn/15 text-warn",
    danger: "bg-danger/15 text-danger",
  }[color];

  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <div className={`mb-3 flex size-9 items-center justify-center rounded-xl ${colorClasses}`}>
        <Icon className="size-5" />
      </div>
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-xl font-bold">{valor}</p>
      {detalle && <p className="mt-0.5 text-xs text-muted">{detalle}</p>}
    </div>
  );
}