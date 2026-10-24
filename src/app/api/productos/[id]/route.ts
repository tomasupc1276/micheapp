import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { conectarDB } from "@/lib/db";
import { exigirSesion } from "@/lib/session";
import { obtenerProducto } from "@/lib/productos";
import { validarProducto } from "@/lib/validar";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const auth = await exigirSesion();
  if (!auth.ok) return auth.respuesta;

  const { id } = await params;
  const producto = await obtenerProducto(id);
  if (!producto) return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 });
  return NextResponse.json({ producto });
}

/** Edita todos los campos del producto (solo admin). */
export async function PUT(req: Request, { params }: Ctx) {
  const auth = await exigirSesion(["admin"]);
  if (!auth.ok) return auth.respuesta;

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }

  const v = validarProducto(body);
  if ("error" in v) return NextResponse.json({ error: v.error }, { status: 400 });

  await conectarDB();
  if (!(await Category.exists({ _id: v.datos.categoria }))) {
    return NextResponse.json({ error: "La categoría no existe" }, { status: 400 });
  }

  // Los campos opcionales vacíos se quitan del documento
  const { etiqueta, descripcion, imagen, ...resto } = v.datos;
  const poner: Record<string, unknown> = { ...resto };
  const quitar: Record<string, 1> = {};
  if (etiqueta) poner.etiqueta = etiqueta;
  else quitar.etiqueta = 1;
  if (descripcion) poner.descripcion = descripcion;
  else quitar.descripcion = 1;
  if (imagen) poner.imagen = imagen;
  else quitar.imagen = 1;

  try {
    const actualizado = await Product.findByIdAndUpdate(
      id,
      Object.keys(quitar).length ? { $set: poner, $unset: quitar } : { $set: poner },
      { new: true }
    );
    if (!actualizado) return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 });
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    if ((err as { code?: number }).code === 11000) {
      return NextResponse.json({ error: "Ya existe un producto con ese nombre" }, { status: 409 });
    }
    throw err;
  }
}

/**
 * Elimina el producto definitivamente (solo admin).
 * Las ventas ya registradas no se alteran: guardan su propia copia del nombre y el precio.
 */
export async function DELETE(_req: Request, { params }: Ctx) {
  const auth = await exigirSesion(["admin"]);
  if (!auth.ok) return auth.respuesta;

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 });
  }

  await conectarDB();
  const eliminado = await Product.findByIdAndDelete(id);
  if (!eliminado) return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

/** Activa o desactiva el producto (solo admin). Cuerpo: { "activo": true | false } */
export async function PATCH(req: Request, { params }: Ctx) {
  const auth = await exigirSesion(["admin"]);
  if (!auth.ok) return auth.respuesta;

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 });
  }

  const body = (await req.json().catch(() => null)) as { activo?: unknown } | null;
  if (!body || typeof body.activo !== "boolean") {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }

  await conectarDB();
  const actualizado = await Product.findByIdAndUpdate(id, { activo: body.activo }, { new: true });
  if (!actualizado) return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 });
  return NextResponse.json({ ok: true, activo: actualizado.activo });
}
