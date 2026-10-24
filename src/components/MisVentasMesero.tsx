import { CircleDollarSign, Utensils, ChevronRight } from "lucide-react";
import Link from "next/link";
import { cop, hace } from "@/lib/formato";
import type { VentaDTO } from "@/lib/ventas";

export default function MisVentasMesero({ ventas }: { ventas: VentaDTO[] }) {
  // Calculamos los totales
  const totalVendido = ventas.reduce((sum, v) => sum + v.total, 0);
  
  // Contamos mesas únicas atendidas (ignorando para llevar)
  const mesasUnicas = new Set(ventas.filter(v => v.tipo === "mesa").map(v => v.mesa)).size;

  return (
    <div className="space-y-5">
      {/* Tarjeta de resumen principal */}
      <div className="rounded-2xl border border-line bg-surface p-5 text-center">
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">Ventas logradas hoy</p>
        <p className="mt-1 text-3xl font-bold text-primary">{cop(totalVendido)} <span className="text-lg">COP</span></p>
      </div>

      {/* Tarjetas secundarias */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <div className="mb-2 flex size-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <Utensils className="size-4" />
          </div>
          <p className="text-xs text-muted">Mesas atendidas</p>
          <p className="mt-1 text-xl font-bold">{mesasUnicas}</p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-4">
          <div className="mb-2 flex size-8 items-center justify-center rounded-lg bg-ok/15 text-ok">
            <CircleDollarSign className="size-4" />
          </div>
          <p className="text-xs text-muted">Pedidos entregados</p>
          <p className="mt-1 text-xl font-bold">{ventas.length}</p>
        </div>
      </div>

      {/* Lista de pedidos */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Tus pedidos de hoy</h2>
          <Link href="/mesero/ventas" className="text-xs font-semibold text-primary">
            Ver todos
          </Link>
        </div>

        {ventas.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-10 text-center">
            <p className="text-sm text-muted">Aún no has registrado pedidos hoy.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {ventas.slice(0, 5).map((v) => (
              <li key={v.id}>
                <Link
                  href={`/mesero/ventas/${v.id}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 transition active:scale-[0.99]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {v.tipo === "mesa" ? `Mesa ${v.mesa}` : `Pedido #${v.numero}`}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {v.articulos} productos · {hace(v.creado)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="shrink-0 text-sm font-bold text-primary">{cop(v.total)}</span>
                    <ChevronRight className="size-4 text-muted" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}