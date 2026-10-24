import Link from "next/link";
import ProductThumb from "@/components/ProductThumb";
import { cop } from "@/lib/formato";
import type { ProductoDTO } from "@/lib/productos";

export default function ProductCard({ p }: { p: ProductoDTO }) {
  const agotado = p.stock === 0;

  return (
    <Link
      href={`/admin/productos/${p.id}`}
      className={`block rounded-2xl border border-line bg-surface p-2.5 transition active:scale-[0.98] ${
        p.activo ? "" : "opacity-55"
      }`}
    >
      <ProductThumb nombre={p.nombre} imagen={p.imagen} className="h-20 w-full" />

      <h3 className="mt-3 truncate text-[15px] font-bold">{p.nombre}</h3>
      <p className="mt-0.5 text-base font-bold text-primary">{cop(p.precio)}</p>

      <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
        {!p.activo ? (
          <span className="rounded-md bg-surface-2 px-2 py-1 font-semibold text-muted">Inactivo</span>
        ) : agotado ? (
          <span className="rounded-md bg-danger/20 px-2 py-1 font-semibold text-danger">Agotado</span>
        ) : (
          <span className="rounded-md bg-surface-2 px-2 py-1 font-semibold text-ink/80">{p.stock} pz</span>
        )}
        <span className="truncate text-muted">{p.etiqueta ?? p.categoriaNombre}</span>
      </div>
    </Link>
  );
}
