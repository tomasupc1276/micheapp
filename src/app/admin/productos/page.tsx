import Link from "next/link";
import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ProductCard from "@/components/ProductCard";
import { listarProductos } from "@/lib/productos";

// Lee de la base de datos en cada visita (no se prerenderiza al compilar)
export const dynamic = "force-dynamic";

export default async function ProductosPage() {
  const productos = await listarProductos();

  return (
    <>
      <PageHeader title="Menú" subtitle="Administra menú y existencias" />

      <div className="mb-4 flex items-center justify-between">
        <p className="text-xs font-medium tracking-wide text-muted">MENÚ ({productos.length})</p>
        <Link
          href="/admin/productos/nuevo"
          className="flex items-center gap-1.5 rounded-lg border border-primary/70 bg-primary-soft px-3 py-1.5 text-sm font-semibold text-primary"
        >
          <Plus className="size-4" />
          Agregar
        </Link>
      </div>

      {productos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-14 text-center">
          <p className="text-sm text-muted">Todavía no hay productos en el menú.</p>
          <Link href="/admin/productos/nuevo" className="mt-3 inline-block text-sm font-semibold text-primary">
            Crear el primero
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {productos.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </>
  );
}
