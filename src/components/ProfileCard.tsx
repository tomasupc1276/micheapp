import type { Sesion } from "@/lib/auth";

/** Tarjeta de usuario (Ajustes del admin / Mi Perfil del mesero). */
export default function ProfileCard({ sesion, detalle }: { sesion: Sesion; detalle: string }) {
  const iniciales = sesion.nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
      <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary-soft text-lg font-bold text-primary">
        {iniciales}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{sesion.nombre}</p>
        <p className="truncate text-xs text-muted">{detalle}</p>
      </div>
      <span className="rounded-md bg-primary-soft px-2 py-1 text-[10px] font-bold tracking-wide text-primary">
        {sesion.rol === "admin" ? "ADMIN" : "STAFF"}
      </span>
    </div>
  );
}
