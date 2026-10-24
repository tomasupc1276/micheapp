import mongoose from "mongoose";
import { MESAS, METODOS_PAGO, type MetodoPago } from "@/lib/constantes";

export interface DatosVenta {
  tipo: "mesa" | "llevar";
  mesa?: number;
  metodoPago: MetodoPago;
  items: { producto: string; cantidad: number }[];
}

/** Valida el cuerpo de una venta. El precio NO viene del cliente: el servidor lo toma de la base de datos. */
export function validarVenta(body: unknown): { datos: DatosVenta } | { error: string } {
  if (typeof body !== "object" || body === null) return { error: "Solicitud inválida" };
  const b = body as Record<string, unknown>;

  if (b.tipo !== "mesa" && b.tipo !== "llevar") return { error: "Elige si es para mesa o para llevar" };

  let mesa: number | undefined;
  if (b.tipo === "mesa") {
    mesa = Number(b.mesa);
    if (!Number.isInteger(mesa) || mesa < 1 || mesa > MESAS) return { error: "Selecciona una mesa válida" };
  }

  if (typeof b.metodoPago !== "string" || !(METODOS_PAGO as readonly string[]).includes(b.metodoPago)) {
    return { error: "Selecciona un método de pago" };
  }

  if (!Array.isArray(b.items) || b.items.length === 0) return { error: "Agrega al menos un producto" };
  if (b.items.length > 50) return { error: "Demasiados productos en una sola venta" };

  // Si un producto viene repetido, se suman las cantidades
  const cantidades = new Map<string, number>();
  for (const raw of b.items) {
    const it = raw as { producto?: unknown; cantidad?: unknown };
    const id = typeof it.producto === "string" ? it.producto : "";
    const cantidad = Number(it.cantidad);
    if (!mongoose.isValidObjectId(id)) return { error: "Producto no válido" };
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 999) return { error: "Cantidad no válida" };
    cantidades.set(id, (cantidades.get(id) ?? 0) + cantidad);
  }

  return {
    datos: {
      tipo: b.tipo,
      mesa,
      metodoPago: b.metodoPago as MetodoPago,
      items: [...cantidades].map(([producto, cantidad]) => ({ producto, cantidad })),
    },
  };
}
