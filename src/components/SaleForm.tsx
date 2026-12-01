"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  Banknote,
  CreditCard,
  Minus,
  Plus,
  Receipt,
  Search,
  Send,
  ShoppingBag,
  Utensils,
} from "lucide-react";
import { ETIQUETA_PAGO, MESAS, METODOS_PAGO, type MetodoPago } from "@/lib/constantes";
import { useConfig } from "@/lib/useConfig";
import type { ProductoDTO } from "@/lib/productos";

const ICONO_PAGO = { efectivo: Banknote, transferencia: ArrowLeftRight, tarjeta: CreditCard } as const;

/** Quita tildes y pasa a minúsculas para que "michelada" encuentre "Micheláda". */
const normalizar = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/**
 * Formulario para registrar una venta (mesa o para llevar).
 *  - variante "admin":  pantalla "Nueva venta" (botón "Cobrar": queda cobrada al instante)
 *  - variante "mesero": pantalla "Nueva Orden" (botón "Registrar Pedido": queda pendiente de cobro)
 *  - `mesaInicial`: mesa preseleccionada (cuando se viene de "Agregar productos" a una mesa activa)
 *
 * Al terminar vuelve a la lista de ventas de su rol, donde aparecen las mesas activas.
 * Si la mesa ya tiene una cuenta abierta, el servidor suma los productos a esa misma cuenta.
 */
export default function SaleForm({
  variante,
  mesaInicial,
  totalMesas = 10,
}: {
  variante: "admin" | "mesero";
  mesaInicial?: number;
  totalMesas?: number;
}) {
  const router = useRouter();
  const { formatMoney } = useConfig();
  const esAdmin = variante === "admin";
  const buscadorRef = useRef<HTMLInputElement>(null);

  const [productos, setProductos] = useState<ProductoDTO[] | null>(null);
  const [errorCarga, setErrorCarga] = useState("");

  const [tipo, setTipo] = useState<"mesa" | "llevar">("mesa");
  const [mesa, setMesa] = useState(mesaInicial ?? 1);
  const [busqueda, setBusqueda] = useState("");
  const [enfocado, setEnfocado] = useState(false);
  const [carrito, setCarrito] = useState<Record<string, number>>({}); // id de producto -> cantidad
  const [metodo, setMetodo] = useState<MetodoPago>("efectivo");

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  const cargarProductos = useCallback(async () => {
    try {
      const res = await fetch("/api/productos", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error();
      setProductos((data.productos as ProductoDTO[]).filter((p) => p.activo));
      setErrorCarga("");
    } catch {
      setErrorCarga("No se pudieron cargar los productos");
    }
  }, []);

  useEffect(() => {
    cargarProductos();
  }, [cargarProductos]);

  const porId = useMemo(() => new Map((productos ?? []).map((p) => [p.id, p])), [productos]);

  const lineas = useMemo(
    () =>
      Object.entries(carrito).flatMap(([id, cantidad]) => {
        const p = porId.get(id);
        return p ? [{ p, cantidad }] : [];
      }),
    [carrito, porId]
  );
  const total = lineas.reduce((s, l) => s + l.p.precio * l.cantidad, 0);
  const articulos = lineas.reduce((s, l) => s + l.cantidad, 0);

  const resultados = useMemo(() => {
    const q = normalizar(busqueda.trim());
    return (productos ?? [])
      .filter((p) => !q || normalizar(`${p.nombre} ${p.etiqueta ?? ""} ${p.categoriaNombre}`).includes(q))
      .slice(0, 8);
  }, [productos, busqueda]);

  function agregar(p: ProductoDTO) {
    if (p.stock - (carrito[p.id] ?? 0) <= 0) return;
    setCarrito((c) => ({ ...c, [p.id]: (c[p.id] ?? 0) + 1 }));
  }

  function cambiar(p: ProductoDTO, delta: number) {
    setCarrito((c) => {
      const n = (c[p.id] ?? 0) + delta;
      const copia = { ...c };
      if (n <= 0) delete copia[p.id];
      else copia[p.id] = Math.min(n, p.stock);
      return copia;
    });
  }

  function cerrarBuscador() {
    setBusqueda("");
    buscadorRef.current?.blur();
    setEnfocado(false);
  }

  async function registrar() {
    setError("");
    if (lineas.length === 0) {
      setError("Agrega al menos un producto");
      return;
    }

    setEnviando(true);
    try {
      const res = await fetch("/api/ventas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipo,
          mesa: tipo === "mesa" ? mesa : undefined,
          metodoPago: metodo,
          items: lineas.map((l) => ({ producto: l.p.id, cantidad: l.cantidad })),
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error ?? "No se pudo registrar la venta");
        await cargarProductos(); // las existencias pudieron cambiar
        return;
      }

      // Vuelve a la lista de ventas (ahí aparece la mesa activa o la venta nueva)
      router.push(esAdmin ? "/admin/ventas" : "/mesero/ventas");
      router.refresh();
    } catch {
      setError("No hay conexión con el servidor");
    } finally {
      setEnviando(false);
    }
  }

  const mostrarResultados = enfocado || busqueda !== "";
  const agregandoAMesa = mesaInicial !== undefined && tipo === "mesa" && mesa === mesaInicial;

  return (
    <div className="space-y-5">
      {/* Mesa / Para llevar (admin y mesero) */}
      <div className="grid grid-cols-2 gap-3">
        {(
          [
            { valor: "mesa", etiqueta: "Mesa", Icono: Utensils },
            { valor: "llevar", etiqueta: "Para llevar", Icono: ShoppingBag },
          ] as const
        ).map(({ valor, etiqueta, Icono }) => (
          <button
            key={valor}
            type="button"
            onClick={() => setTipo(valor)}
            aria-pressed={tipo === valor}
            className={`flex items-center justify-center gap-2 rounded-2xl border py-3.5 font-semibold transition ${
              tipo === valor
                ? "border-primary bg-primary text-white shadow-[0_6px_24px_rgba(75,123,255,0.3)]"
                : "border-line bg-surface-2 text-ink/80"
            }`}
          >
            <Icono className="size-5" />
            {etiqueta}
          </button>
        ))}
      </div>

      {/* Mesas (Selector Desplegable) */}
      {tipo === "mesa" && (
        <div>
          <p className="mb-2 text-xs font-medium tracking-wide text-muted">
            {esAdmin ? "MESA" : "MESA ASIGNADA"}
          </p>
          <div className="relative">
            <select
              value={mesa}
              onChange={(e) => setMesa(Number(e.target.value))}
              className="input input--plain appearance-none w-full cursor-pointer pr-10"
            >
              {Array.from({ length: totalMesas }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  Mesa {n}
                </option>
              ))}
            </select>
            
            {/* Flecha visual personalizada para el select */}
            <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-muted">
              <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* Buscador */}
      <div>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
          <input
            ref={buscadorRef}
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            onFocus={() => setEnfocado(true)}
            onBlur={() => setEnfocado(false)}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.preventDefault();
            }}
            disabled={!productos}
            placeholder={productos ? "Busca michelada o botana..." : "Cargando productos..."}
            className="input"
          />
        </div>

        {errorCarga && (
          <p role="alert" className="mt-2 text-sm text-danger">
            {errorCarga}{" "}
            <button type="button" onClick={cargarProductos} className="font-semibold underline">
              Reintentar
            </button>
          </p>
        )}

        {mostrarResultados && productos && (
          // onMouseDown evita que el buscador pierda el foco antes de registrar el toque en un resultado
          <div
            onMouseDown={(e) => e.preventDefault()}
            className="mt-2 overflow-hidden rounded-xl border border-line bg-surface"
          >
            {resultados.length === 0 ? (
              <p className="px-4 py-4 text-sm text-muted">No hay productos que coincidan.</p>
            ) : (
              <ul className="divide-y divide-line">
                {resultados.map((p) => {
                  const disponible = p.stock - (carrito[p.id] ?? 0);
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => {
                          agregar(p);
                          cerrarBuscador(); // la lista se cierra al elegir un producto
                        }}
                        disabled={disponible <= 0}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left disabled:opacity-45"
                      >
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">{p.nombre}</span>
                          <span className="block truncate text-xs text-muted">{p.etiqueta ?? p.categoriaNombre}</span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block font-bold text-primary">{formatMoney(p.precio)}</span>
                          <span className={`block text-xs ${p.stock === 0 ? "text-danger" : "text-muted"}`}>
                            {p.stock === 0 ? "Agotado" : disponible <= 0 ? "Sin más existencias" : `${disponible} pz`}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            <button
              type="button"
              onClick={cerrarBuscador}
              className="w-full border-t border-line py-3 text-sm font-semibold text-primary"
            >
              Listo
            </button>
          </div>
        )}
      </div>

      {/* Productos de la venta */}
      <div>
        <p className="mb-2 text-xs font-medium tracking-wide text-muted">
          {esAdmin ? "MICHELADAS SELECCIONADAS" : "MICHELADAS DEL PEDIDO"}
        </p>

        {lineas.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface/60 px-4 py-8 text-center text-sm text-muted">
            Busca y agrega micheladas o botanas.
          </div>
        ) : (
          <ul className="space-y-3">
            {lineas.map(({ p, cantidad }) => (
              <li
                key={p.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">{p.nombre}</p>
                  <p className="mt-0.5 text-xs text-muted">{formatMoney(p.precio)} c/u</p>
                </div>
                <div className="flex shrink-0 items-center gap-1 rounded-xl border border-line bg-surface-2 px-1">
                  <button
                    type="button"
                    onClick={() => cambiar(p, -1)}
                    aria-label={`Quitar una ${p.nombre}`}
                    className="flex size-9 items-center justify-center text-ink/80"
                  >
                    <Minus className="size-4" />
                  </button>
                  <span className="w-6 text-center text-sm font-bold">{cantidad}</span>
                  <button
                    type="button"
                    onClick={() => cambiar(p, 1)}
                    disabled={cantidad >= p.stock}
                    aria-label={`Agregar una ${p.nombre}`}
                    className="flex size-9 items-center justify-center text-ink/80 disabled:opacity-35"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Método de pago */}
      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-line bg-surface p-2">
        {METODOS_PAGO.map((m) => {
          const Icono = ICONO_PAGO[m];
          return (
            <button
              key={m}
              type="button"
              onClick={() => setMetodo(m)}
              aria-pressed={metodo === m}
              className={`flex flex-col items-center gap-1 rounded-xl px-1 py-2.5 text-xs font-semibold transition ${
                metodo === m ? "bg-primary text-white" : "bg-surface-2 text-ink/80"
              }`}
            >
              <Icono className="size-5" />
              {ETIQUETA_PAGO[m]}
            </button>
          );
        })}
      </div>

      {/* Resumen y botón */}
      <div className="space-y-3 rounded-2xl border border-line bg-surface p-4">
        <div className="flex items-center justify-between text-sm text-muted">
          <span>Productos</span>
          <span>{articulos}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-semibold">{esAdmin ? "Total a pagar" : "Total Pedido"}</span>
          <span className="text-xl font-bold text-primary">{formatMoney(total)} COP</span>
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={registrar}
          disabled={enviando || lineas.length === 0}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 font-semibold text-white shadow-[0_8px_30px_rgba(75,123,255,0.3)] transition active:scale-[0.99] disabled:opacity-50"
        >
          {esAdmin ? <Receipt className="size-5" /> : <Send className="size-5" />}
          {enviando
            ? "Registrando..."
            : esAdmin
              ? "Cobrar"
              : agregandoAMesa
                ? `Agregar a la Mesa ${mesa}`
                : `Registrar Pedido${tipo === "mesa" ? ` (Mesa ${mesa})` : ""}`}
        </button>
      </div>
    </div>
  );
}
