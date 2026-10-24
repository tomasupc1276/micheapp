import mongoose from "mongoose";
import { conectarDB } from "@/lib/db";
import { Sale } from "@/models/Sale";
import "@/models/User"; // registra el modelo para poder usar populate

export type Rango = "hoy" | "semana" | "mes";

export function esRango(v: unknown): v is Rango {
  return v === "hoy" || v === "semana" || v === "mes";
}

const UTC_MENOS_5 = 5 * 60 * 60 * 1000; // Colombia no tiene horario de verano
const DIA = 24 * 60 * 60 * 1000;

/** Inicio del período (medianoche en hora de Colombia): hoy, esta semana (desde el lunes) o este mes. */
export function inicioDeRango(rango: Rango): Date {
  const local = new Date(Date.now() - UTC_MENOS_5); // sus campos UTC equivalen a la hora local de Colombia
  const y = local.getUTCFullYear();
  const m = local.getUTCMonth();
  const d = local.getUTCDate();

  let inicioLocal = Date.UTC(y, m, d);
  if (rango === "semana") inicioLocal -= ((local.getUTCDay() + 6) % 7) * DIA; // retrocede hasta el lunes
  if (rango === "mes") inicioLocal = Date.UTC(y, m, 1);

  return new Date(inicioLocal + UTC_MENOS_5);
}

/** Venta lista para mostrar (objeto simple). */
export interface VentaDTO {
  id: string;
  numero: number;
  tipo: "mesa" | "llevar";
  mesa?: number;
  articulos: number; // suma de cantidades
  total: number;
  metodoPago: "efectivo" | "transferencia" | "tarjeta";
  estado: "pendiente" | "cobrado";
  creado: string; // fecha ISO
  meseroNombre: string;
}

type Linea = { nombre: string; precio: number; cantidad: number };

type Cruda = {
  _id: mongoose.Types.ObjectId;
  numero: number;
  tipo: "mesa" | "llevar";
  mesa?: number;
  items: Linea[];
  total: number;
  metodoPago: VentaDTO["metodoPago"];
  estado: VentaDTO["estado"];
  mesero: { nombre: string } | null;
  createdAt: Date;
};

function aDTO(v: Cruda): VentaDTO {
  return {
    id: String(v._id),
    numero: v.numero,
    tipo: v.tipo,
    mesa: v.mesa,
    articulos: v.items.reduce((s, i) => s + i.cantidad, 0),
    total: v.total,
    metodoPago: v.metodoPago,
    estado: v.estado,
    creado: v.createdAt.toISOString(),
    meseroNombre: v.mesero?.nombre ?? "—",
  };
}

/** Ventas del período (más recientes primero). */
export async function listarVentas(rango: Rango): Promise<VentaDTO[]> {
  await conectarDB();
  const docs = await Sale.find({ createdAt: { $gte: inicioDeRango(rango) } })
    .populate("mesero", "nombre")
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();

  return (docs as unknown as Cruda[]).map(aDTO);
}

/**
 * Ventas pendientes de cobro: mesas activas y pedidos para llevar sin cobrar.
 * No tienen límite de fecha: una mesa sigue activa hasta que se cobre.
 */
export async function listarPendientes(): Promise<VentaDTO[]> {
  await conectarDB();
  const docs = await Sale.find({ estado: "pendiente" })
    .populate("mesero", "nombre")
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();

  return (docs as unknown as Cruda[]).map(aDTO);
}

/** Una venta con todas sus líneas (para la pantalla de detalle). */
export interface VentaDetalleDTO extends VentaDTO {
  items: Linea[];
}

export async function obtenerVenta(id: string): Promise<VentaDetalleDTO | null> {
  if (!mongoose.isValidObjectId(id)) return null;
  await conectarDB();
  const doc = await Sale.findById(id).populate("mesero", "nombre").lean();
  if (!doc) return null;

  const v = doc as unknown as Cruda;
  return {
    ...aDTO(v),
    items: v.items.map((i) => ({ nombre: i.nombre, precio: i.precio, cantidad: i.cantidad })),
  };
}
