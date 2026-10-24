import BackLink from "@/components/BackLink";
import { ETIQUETA_PAGO } from "@/lib/constantes";
import { cop, fechaHora, hace } from "@/lib/formato";
import type { VentaDetalleDTO } from "@/lib/ventas";

function Fila({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3.5 text-sm">
      <span>{etiqueta}</span>
      <span className="text-right text-muted">{valor}</span>
    </div>
  );
}

/**
 * Detalle de una venta (productos, total e información). Lo usan el admin y el mesero;
 * cada uno pasa sus propios botones como `children`.
 */
export default function SaleDetailView({
  v,
  volverHref,
  nota,
  children,
}: {
  v: VentaDetalleDTO;
  volverHref: string;
  /** Aviso opcional que se muestra arriba (por ejemplo, para las mesas activas). */
  nota?: string;
  children?: React.ReactNode;
}) {
  const titulo = v.tipo === "mesa" ? `Mesa ${v.mesa}` : `Pedido #${v.numero}`;
  const pendiente = v.estado === "pendiente";

  return (
    <>
      <BackLink href={volverHref} label="Volver a ventas" />

      <header className="mb-6 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold">{titulo}</h1>
          <p className="mt-1 text-sm text-muted">
            Pedido #{v.numero} · {hace(v.creado)}
          </p>
        </div>
        <span
          className={`mt-1 shrink-0 rounded-md px-2.5 py-1 text-xs font-bold ${
            pendiente ? "bg-danger/20 text-danger" : "bg-primary-soft text-primary"
          }`}
        >
          {pendiente ? "Pendiente" : "Cobrado"}
        </span>
      </header>

      {nota && (
        <p className="mb-4 rounded-xl border border-warn/40 bg-warn/5 px-4 py-3 text-sm text-warn">{nota}</p>
      )}

      {/* Productos */}
      <h2 className="mb-2 text-sm font-semibold">Productos</h2>
      <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
        {v.items.map((i, idx) => (
          <div key={idx} className="flex items-center justify-between gap-3 px-4 py-3.5 text-sm">
            <div className="min-w-0">
              <p className="truncate font-semibold">{i.nombre}</p>
              <p className="mt-0.5 text-xs text-muted">
                {i.cantidad} × {cop(i.precio)}
              </p>
            </div>
            <span className="shrink-0 font-semibold">{cop(i.precio * i.cantidad)}</span>
          </div>
        ))}
        <div className="flex items-center justify-between gap-3 bg-surface-2 px-4 py-4">
          <span className="font-semibold">Total</span>
          <span className="text-xl font-bold text-primary">{cop(v.total)} COP</span>
        </div>
      </div>

      {/* Información */}
      <h2 className="mt-6 mb-2 text-sm font-semibold">Información</h2>
      <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
        <Fila etiqueta="Tipo" valor={v.tipo === "mesa" ? `Mesa ${v.mesa}` : "Para llevar"} />
        <Fila etiqueta="Método de pago" valor={ETIQUETA_PAGO[v.metodoPago]} />
        <Fila etiqueta="Registrado por" valor={v.meseroNombre} />
        <Fila etiqueta="Fecha" valor={fechaHora(v.creado)} />
      </div>

      {children && <div className="mt-6">{children}</div>}
    </>
  );
}
