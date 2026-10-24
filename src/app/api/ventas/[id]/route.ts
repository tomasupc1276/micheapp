import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { conectarDB } from "@/lib/db";
import { exigirSesion } from "@/lib/session";
import { Product } from "@/models/Product";
import { Sale } from "@/models/Sale";

type Ctx = { params: Promise<{ id: string }> };

/** Anula (elimina) una venta y devuelve sus productos al inventario (solo admin). */
export async function DELETE(_req: Request, { params }: Ctx) {
  const auth = await exigirSesion(["admin"]);
  if (!auth.ok) return auth.respuesta;

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Venta no encontrada" }, { status: 404 });
  }

  await conectarDB();
  const venta = await Sale.findByIdAndDelete(id);
  if (!venta) return NextResponse.json({ error: "Venta no encontrada" }, { status: 404 });

  // Devuelve las existencias (si el producto ya no existe, simplemente no hay nada que actualizar)
  await Promise.all(
    venta.items.map((i) => Product.updateOne({ _id: i.producto }, { $inc: { stock: i.cantidad } }))
  );
  return NextResponse.json({ ok: true });
}

/** Marca una venta pendiente como cobrada (solo admin). */
export async function PATCH(_req: Request, { params }: Ctx) {
  const auth = await exigirSesion(["admin"]);
  if (!auth.ok) return auth.respuesta;

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Venta no encontrada" }, { status: 404 });
  }

  await conectarDB();
  const venta = await Sale.findByIdAndUpdate(id, { estado: "cobrado" }, { new: true });
  if (!venta) return NextResponse.json({ error: "Venta no encontrada" }, { status: 404 });
  return NextResponse.json({ ok: true, estado: venta.estado });
}
