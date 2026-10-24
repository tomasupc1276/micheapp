import Link from "next/link";
import { Plus, Search } from "lucide-react";
import AutoRefresh from "@/components/AutoRefresh";
import PageHeader from "@/components/PageHeader";
import SaleCard from "@/components/SaleCard";
import { ETIQUETA_PAGO } from "@/lib/constantes";
import { cop } from "@/lib/formato";
import { esRango, listarVentas, type Rango } from "@/lib/ventas";

// Lee de la base de datos en cada visita (no se prerenderiza al compilar)
export const dynamic = "force-dynamic";

const FILTROS: { valor: Rango; etiqueta: string }[] = [
  { valor: "hoy", etiqueta: "Hoy" },
  { valor: "semana", etiqueta: "Esta Semana" },
  { valor: "mes", etiqueta: "Este Mes" },
];

/** Quita tildes y pasa a minúsculas para comparar textos. */
const normalizar = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default async function VentasAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ rango?: string; q?: string }>;
}) {
  const { rango: rangoParam, q: qParam } = await searchParams;
  const rango: Rango = esRango(rangoParam) ? rangoParam : "hoy";
  const q = (qParam ?? "").trim();

  const todas = await listarVentas(rango);

  // Búsqueda por mesa, número de pedido, mesero, estado o método de pago
  const buscado = normalizar(q);
  const ventas = buscado
    ? todas.filter((v) =>
        normalizar(
          [
            v.tipo === "mesa" ? `mesa ${v.mesa}` : "para llevar",
            `pedido #${v.numero}`,
            String(v.numero),
            v.meseroNombre,
            v.estado,
            ETIQUETA_PAGO[v.metodoPago],
          ].join(" ")
        ).includes(buscado)
      )
    : todas;

  const totalCobrado = ventas.filter((v) => v.estado === "cobrado").reduce((s, v) => s + v.total, 0);
  const hrefRango = (r: Rango) => `/admin/ventas?rango=${r}${q ? `&q=${encodeURIComponent(q)}` : ""}`;

  return (
    <>
      <AutoRefresh />
      <PageHeader
        title="Ventas recientes"
        subtitle="Registro de ventas de micheladas"
        action={
          <Link
            href="/admin/ventas/nueva"
            aria-label="Nueva venta"
            className="flex size-10 items-center justify-center rounded-xl border border-line bg-surface text-primary"
          >
            <Plus className="size-5" />
          </Link>
        }
      />

      {/* Buscador (formulario GET: al pulsar Enter se recarga la lista con el texto buscado) */}
      <form action="/admin/ventas" className="relative mb-3">
        <input type="hidden" name="rango" value={rango} />
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Buscar venta, mesa o pedido..."
          className="input"
        />
      </form>

      <div className="mb-4 flex gap-2">
        {FILTROS.map((f) => (
          <Link
            key={f.valor}
            href={hrefRango(f.valor)}
            aria-current={rango === f.valor ? "true" : undefined}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
              rango === f.valor ? "border-primary bg-primary-soft text-primary" : "border-line bg-surface-2 text-muted"
            }`}
          >
            {f.etiqueta}
          </Link>
        ))}
      </div>

      <p className="mb-3 text-xs text-muted">
        {ventas.length} {ventas.length === 1 ? "venta" : "ventas"} · {cop(totalCobrado)} cobrado
      </p>

      {ventas.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-14 text-center">
          <p className="text-sm text-muted">
            {q ? `No se encontraron ventas para "${q}".` : "No hay ventas en este período."}
          </p>
          {q ? (
            <Link href={`/admin/ventas?rango=${rango}`} className="mt-3 inline-block text-sm font-semibold text-primary">
              Limpiar búsqueda
            </Link>
          ) : (
            <Link href="/admin/ventas/nueva" className="mt-3 inline-block text-sm font-semibold text-primary">
              Registrar una venta
            </Link>
          )}
        </div>
      ) : (
        <ul className="space-y-3">
          {ventas.map((v) => (
            <SaleCard key={v.id} v={v} />
          ))}
        </ul>
      )}
    </>
  );
}
