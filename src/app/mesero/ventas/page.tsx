import Link from "next/link";
import { Plus } from "lucide-react";
import AutoRefresh from "@/components/AutoRefresh";
import PageHeader from "@/components/PageHeader";
import SaleCard from "@/components/SaleCard";
import { listarPendientes } from "@/lib/ventas";

// Lee de la base de datos en cada visita (no se prerenderiza al compilar)
export const dynamic = "force-dynamic";

/**
 * Ventas del mesero: las mesas activas (cuentas pendientes de cobro).
 * Cuando el admin cobra una cuenta, desaparece de esta lista.
 * Para registrar una orden nueva se usa el botón "+".
 */
export default async function VentasMeseroPage() {
  const pendientes = await listarPendientes();

  return (
    <>
      <AutoRefresh />
      <PageHeader
        title="Ventas"
        subtitle="Mesas activas y pedidos por cobrar"
        action={
          <Link
            href="/mesero/ventas/nueva"
            aria-label="Nueva orden"
            className="flex size-10 items-center justify-center rounded-xl border border-line bg-surface text-primary"
          >
            <Plus className="size-5" />
          </Link>
        }
      />

      <p className="mb-3 text-xs font-medium tracking-wide text-muted">MESAS ACTIVAS ({pendientes.length})</p>

      {pendientes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-14 text-center">
          <p className="text-sm text-muted">No hay mesas activas en este momento.</p>
          <Link href="/mesero/ventas/nueva" className="mt-3 inline-block text-sm font-semibold text-primary">
            Registrar una orden
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {pendientes.map((v) => (
            <SaleCard key={v.id} v={v} base="/mesero/ventas" />
          ))}
        </ul>
      )}
    </>
  );
}
