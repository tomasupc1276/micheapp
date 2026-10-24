import { conectarDB } from "@/lib/db";
import { Sale } from "@/models/Sale";
import { inicioDeRango } from "@/lib/ventas";

// ────────────────────────────────────────────────────────────────────────────
// RESUMEN DEL DÍA (KPIs del dashboard)
// ────────────────────────────────────────────────────────────────────────────

export interface ResumenHoy {
  totalVendido: number;        // suma de totales cobrados hoy
  totalUtilidad: number;       // suma de (precio - costo) * cantidad, solo cobrados
  ventas: number;              // cantidad de ventas cobradas hoy
  micheladas: number;          // suma de cantidades vendidas hoy
  ticketPromedio: number;      // totalVendido / ventas (0 si no hay ventas)
  pendientesCobro: number;     // total de ventas pendientes (mesas abiertas)
  mesasPendientes: number;     // cantidad de mesas abiertas
}

export async function resumenHoy(): Promise<ResumenHoy> {
  await conectarDB();

  const desde = inicioDeRango("hoy");

  // Solo ventas cobradas de hoy
  const cobradas = await Sale.find({ estado: "cobrado", createdAt: { $gte: desde } })
    .select("items total")
    .lean();

  let totalVendido = 0;
  let totalUtilidad = 0;
  let micheladas = 0;

  for (const v of cobradas) {
    totalVendido += v.total;
    for (const it of v.items) {
      totalUtilidad += (it.precio - it.costo) * it.cantidad;
      micheladas += it.cantidad;
    }
  }

  const ventas = cobradas.length;
  const ticketPromedio = ventas > 0 ? totalVendido / ventas : 0;

  // Pendientes (sin filtro de fecha: una mesa sigue abierta hasta que se cobre)
  const pendientes = await Sale.find({ estado: "pendiente" }).select("total tipo").lean();
  const pendientesCobro = pendientes.reduce((s, v) => s + v.total, 0);
  const mesasPendientes = pendientes.filter((v) => v.tipo === "mesa").length;

  return {
    totalVendido,
    totalUtilidad,
    ventas,
    micheladas,
    ticketPromedio,
    pendientesCobro,
    mesasPendientes,
  };
}

// ────────────────────────────────────────────────────────────────────────────
// GRÁFICA DE LOS ÚLTIMOS 7 DÍAS
// ────────────────────────────────────────────────────────────────────────────

export interface DiaVenta {
  dia: string;      // "lun", "mar", ... o "24/10"
  fecha: string;    // ISO date YYYY-MM-DD (para key)
  total: number;    // total vendido ese día
  ventas: number;   // cantidad de ventas
}

export async function ventasUltimos7Dias(): Promise<DiaVenta[]> {
  await conectarDB();

  const hoy = inicioDeRango("hoy");
  const desde = new Date(hoy.getTime() - 6 * 24 * 60 * 60 * 1000); // hace 6 días + hoy = 7

  const ventas = await Sale.find({ estado: "cobrado", createdAt: { $gte: desde } })
    .select("total createdAt")
    .lean();

  // Agrupar por día usando hora de Colombia (UTC-5)
  const OFFSET = 5 * 60 * 60 * 1000;
  const dias = new Map<string, { total: number; ventas: number }>();

  for (let i = 0; i < 7; i++) {
    const d = new Date(desde.getTime() + i * 24 * 60 * 60 * 1000);
    const local = new Date(d.getTime() - OFFSET);
    const key = local.toISOString().slice(0, 10);
    dias.set(key, { total: 0, ventas: 0 });
  }

  for (const v of ventas) {
    const local = new Date(new Date(v.createdAt).getTime() - OFFSET);
    const key = local.toISOString().slice(0, 10);
    const dia = dias.get(key);
    if (dia) {
      dia.total += v.total;
      dia.ventas += 1;
    }
  }

  const NOMBRE_DIA = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
  return Array.from(dias.entries()).map(([fecha, datos]) => {
    const local = new Date(fecha + "T00:00:00Z");
    return {
      fecha,
      dia: NOMBRE_DIA[local.getUTCDay()],
      total: datos.total,
      ventas: datos.ventas,
    };
  });
}

// ────────────────────────────────────────────────────────────────────────────
// TOP PRODUCTOS DEL PERÍODO
// ────────────────────────────────────────────────────────────────────────────

export interface TopProducto {
  nombre: string;
  cantidad: number;    // unidades vendidas
  ingreso: number;     // ingreso total del producto
}

export async function topProductos(
  rango: "hoy" | "semana" | "mes" = "hoy",
  limite = 5
): Promise<TopProducto[]> {
  await conectarDB();

  const desde = inicioDeRango(rango);
  const ventas = await Sale.find({ estado: "cobrado", createdAt: { $gte: desde } })
    .select("items")
    .lean();

  const acumulado = new Map<string, { cantidad: number; ingreso: number }>();

  for (const v of ventas) {
    for (const it of v.items) {
      const actual = acumulado.get(it.nombre) ?? { cantidad: 0, ingreso: 0 };
      actual.cantidad += it.cantidad;
      actual.ingreso += it.precio * it.cantidad;
      acumulado.set(it.nombre, actual);
    }
  }

  return Array.from(acumulado.entries())
    .map(([nombre, datos]) => ({ nombre, ...datos }))
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, limite);
}

// ────────────────────────────────────────────────────────────────────────────
// VENTAS POR CATEGORÍA
// ────────────────────────────────────────────────────────────────────────────

export interface VentaCategoria {
  categoria: string;
  total: number;
}

export async function ventasPorCategoria(rango: "hoy" | "semana" | "mes" = "mes"): Promise<VentaCategoria[]> {
  await conectarDB();
  const desde = inicioDeRango(rango);

  // Buscamos las ventas cobradas en el rango
  const ventas = await Sale.find({ estado: "cobrado", createdAt: { $gte: desde } })
    .select("items")
    .lean();

  const acumulado = new Map<string, number>();

  for (const v of ventas) {
    for (const it of v.items) {
      // Como el modelo Sale no guarda la categoría, usaremos el nombre del producto
      // o si tienes la categoría en el ítem, cámbialo aquí.
      // Por ahora, lo agruparemos por el nombre del producto como categoría.
      const cat = it.nombre; // Aquí idealmente iría it.categoria, pero no está en el modelo.
      const actual = acumulado.get(cat) ?? 0;
      acumulado.set(cat, actual + (it.precio * it.cantidad));
    }
  }

  return Array.from(acumulado.entries())
    .map(([categoria, total]) => ({ categoria, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 4); // Top 4 categorías/productos
}