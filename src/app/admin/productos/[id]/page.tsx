import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CircleDollarSign, Coins, FileText, Folder, Pencil } from "lucide-react";
import ProductThumb from "@/components/ProductThumb";
import DeleteProductButton from "@/components/DeleteProductButton";
import ToggleActivoButton from "@/components/ToggleActivoButton";
import { cop, fechaHora } from "@/lib/formato";
import { obtenerProducto } from "@/lib/productos";

export const dynamic = "force-dynamic";

function Fila({ etiqueta, valor, destacado }: { etiqueta: string; valor: string; destacado?: "ok" | "danger" }) {
  const color = destacado === "ok" ? "text-ok" : destacado === "danger" ? "text-danger" : "text-muted";
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3.5 text-sm">
      <span>{etiqueta}</span>
      <span className={`text-right ${color}`}>{valor}</span>
    </div>
  );
}

export default async function DetalleProductoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await obtenerProducto(id);
  if (!p) notFound();

  const utilidad = p.precio - p.costo;
  const margen = p.precio > 0 ? Math.round((utilidad / p.precio) * 100) : 0;

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <Link href="/admin/productos" aria-label="Volver al menú" className="text-primary">
          <ArrowLeft className="size-6" />
        </Link>
        <Link href={`/admin/productos/${p.id}/editar`} aria-label="Editar producto" className="text-primary">
          <Pencil className="size-5" />
        </Link>
      </div>

      {/* Encabezado */}
      <div className="flex items-center gap-4">
        <ProductThumb nombre={p.nombre} imagen={p.imagen} className="size-24 shrink-0" />
        <div className="min-w-0">
          <h1 className="text-2xl leading-tight font-bold">{p.nombre}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                p.activo ? "bg-primary-soft text-primary" : "bg-surface-2 text-muted"
              }`}
            >
              <span className={`size-1.5 rounded-full ${p.activo ? "bg-primary" : "bg-muted"}`} />
              {p.activo ? "Activo" : "Inactivo"}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-surface-2 px-2.5 py-1 text-xs text-ink/80">
              <Folder className="size-3.5" />
              {p.categoriaNombre}
            </span>
          </div>
        </div>
      </div>

      {/* Precio y costo */}
      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <div className="flex items-center gap-3">
            <CircleDollarSign className="size-6 text-primary" />
            <div>
              <p className="text-[11px] text-muted">Precio de venta</p>
              <p className="text-lg font-bold">{cop(p.precio)}</p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-4">
          <div className="flex items-center gap-3">
            <Coins className="size-6 text-primary" />
            <div>
              <p className="text-[11px] text-muted">Costo del producto</p>
              <p className="text-lg font-bold">{cop(p.costo)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Descripción */}
      {p.descripcion && (
        <div className="mt-3 flex gap-3 rounded-2xl border border-line bg-surface p-4">
          <FileText className="mt-0.5 size-5 shrink-0 text-primary" />
          <div>
            <p className="text-sm font-semibold">Descripción</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{p.descripcion}</p>
          </div>
        </div>
      )}

      {/* Información adicional */}
      <h2 className="mt-6 mb-2 text-sm font-semibold">Información adicional</h2>
      <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
        <Fila etiqueta="Categoría" valor={p.categoriaNombre} />
        <Fila etiqueta="Estado" valor={p.activo ? "Activo" : "Inactivo"} />
        <Fila
          etiqueta="Existencias"
          valor={p.stock === 0 ? "Agotado" : `${p.stock} pz`}
          destacado={p.stock === 0 ? "danger" : undefined}
        />
        <Fila
          etiqueta="Utilidad por pieza"
          valor={`${cop(utilidad)} (${margen}%)`}
          destacado={utilidad < 0 ? "danger" : "ok"}
        />
        <Fila etiqueta="Fecha de creación" valor={fechaHora(p.creado)} />
      </div>

      {/* Acciones */}
      <div className="mt-6 space-y-3">
        <Link
          href={`/admin/productos/${p.id}/editar`}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 font-semibold text-white shadow-[0_8px_30px_rgba(75,123,255,0.3)]"
        >
          <Pencil className="size-5" />
          Editar producto
        </Link>
        <ToggleActivoButton id={p.id} activo={p.activo} />
        <DeleteProductButton id={p.id} nombre={p.nombre} />
      </div>
    </>
  );
}
