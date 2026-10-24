import Link from "next/link";
import { ArrowLeftRight, Banknote, CreditCard } from "lucide-react";
import { cop, hace } from "@/lib/formato";
import type { VentaDTO } from "@/lib/ventas";

const ICONO_PAGO = { efectivo: Banknote, transferencia: ArrowLeftRight, tarjeta: CreditCard } as const;

/**
 * Tarjeta de la lista de ventas. Al tocarla se abre el detalle de la venta.
 * `base` es la ruta de la lista del rol: "/admin/ventas" (por defecto) o "/mesero/ventas".
 */
export default function SaleCard({ v, base = "/admin/ventas" }: { v: VentaDTO; base?: string }) {
  const Icono = ICONO_PAGO[v.metodoPago];
  const titulo = v.tipo === "mesa" ? `Mesa ${v.mesa}` : `Pedido #${v.numero}`;
  const pendiente = v.estado === "pendiente";

  return (
    <li>
      <Link
        href={`${base}/${v.id}`}
        className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 transition active:scale-[0.99]"
      >
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-ink/80">
          <Icono className="size-5" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{titulo}</p>
          <p className="truncate text-xs text-muted">
            {v.articulos} {v.articulos === 1 ? "michelada" : "micheladas"} · {hace(v.creado)}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <p className="font-bold">{cop(v.total)}</p>
          <span
            className={`mt-1 inline-block rounded-md px-2 py-0.5 text-[10px] font-bold ${
              pendiente ? "bg-danger/20 text-danger" : "bg-primary-soft text-primary"
            }`}
          >
            {pendiente ? "Pendiente" : "Cobrado"}
          </span>
        </div>
      </Link>
    </li>
  );
}
