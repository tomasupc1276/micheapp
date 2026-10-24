import Link from "next/link";
import { Bell, CircleDollarSign, Coins, Receipt, Settings, TrendingUp, Utensils } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import Chart7Dias from "@/components/Chart7Dias";
import AutoRefresh from "@/components/AutoRefresh";
import { getSesion } from "@/lib/session";
import { cop } from "@/lib/formato";
import { resumenHoy, ventasUltimos7Dias, topProductos } from "@/lib/reportes";

export const dynamic = "force-dynamic";

const btn = "flex size-10 items-center justify-center rounded-xl border border-line bg-surface text-primary";

export default async function InicioPage() {
  const [sesion, resumen, chart, top] = await Promise.all([
    getSesion(),
    resumenHoy(),
    ventasUltimos7Dias(),
    topProductos("hoy", 3),
  ]);

  const primerNombre = sesion?.nombre.split(" ")[0] ?? "";

  return (
    <>
      <AutoRefresh cadaSegundos={30} />
      <PageHeader
        title={`¡Hola, ${primerNombre}!`}
        subtitle="Tu stand de micheladas hoy en números"
        action={
          <>
            <Link href="/admin/ajustes" aria-label="Ajustes" className={btn}>
              <Settings className="size-5" />
            </Link>
            <button type="button" aria-label="Notificaciones" className={btn}>
              <Bell className="size-5" />
            </button>
          </>
        }
      />

      {/* KPIs del día */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          icon={CircleDollarSign}
          label="Ventas de hoy"
          valor={cop(resumen.totalVendido)}
          detalle={`${resumen.ventas} ${resumen.ventas === 1 ? "pedido" : "pedidos"}`}
          color="primary"
        />
        <StatCard
          icon={Coins}
          label="Utilidad de hoy"
          valor={cop(resumen.totalUtilidad)}
          detalle="Después del costo"
          color="ok"
        />
        <StatCard
          icon={Utensils}
          label="Micheladas vendidas"
          valor={String(resumen.micheladas)}
          detalle="Unidades hoy"
          color="primary"
        />
        <StatCard
          icon={Receipt}
          label="Ticket promedio"
          valor={cop(resumen.ticketPromedio)}
          detalle="Por pedido"
          color="primary"
        />
      </div>

      {/* Pendientes de cobro */}
      {resumen.mesasPendientes > 0 && (
        <Link
          href="/admin/ventas"
          className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-warn/40 bg-warn/5 px-4 py-3.5 transition active:scale-[0.99]"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold text-warn">
              {resumen.mesasPendientes} {resumen.mesasPendientes === 1 ? "mesa abierta" : "mesas abiertas"}
            </p>
            <p className="mt-0.5 text-xs text-muted">Pendientes de cobro</p>
          </div>
          <span className="shrink-0 text-right">
            <span className="block font-bold text-warn">{cop(resumen.pendientesCobro)}</span>
            <span className="block text-[11px] text-muted">Ver ventas</span>
          </span>
        </Link>
      )}

      {/* Gráfica */}
      <div className="mt-4">
        <Chart7Dias datos={chart} />
      </div>

      {/* Top productos de hoy */}
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold">
            <TrendingUp className="size-4 text-primary" />
            Más vendidas hoy
          </h2>
          <Link href="/admin/reportes" className="text-xs font-semibold text-primary">
            Ver más
          </Link>
        </div>

        {top.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface/60 px-4 py-8 text-center">
            <p className="text-sm text-muted">Aún no hay ventas hoy.</p>
          </div>
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
            {top.map((p, i) => (
              <li key={p.nombre} className="flex items-center gap-3 px-4 py-3.5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-xs font-bold text-primary">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{p.nombre}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {p.cantidad} {p.cantidad === 1 ? "unidad" : "unidades"}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-bold text-primary">{cop(p.ingreso)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}