import { NextResponse } from "next/server";
import { conectarDB } from "@/lib/db";
import { exigirSesion } from "@/lib/session";
import { listarProductos } from "@/lib/productos";
import { validarProducto } from "@/lib/validar";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";

/** Lista de productos. El admin ve todos; el mesero solo los activos. */
export async function GET() {
  const auth = await exigirSesion();
  if (!auth.ok) return auth.respuesta;

  const productos = await listarProductos();
  const visibles = auth.sesion.rol === "admin" ? productos : productos.filter((p) => p.activo);
  return NextResponse.json({ productos: visibles });
}

/** Crea un producto (solo admin). */
export async function POST(req: Request) {
  const auth = await exigirSesion(["admin"]);
  if (!auth.ok) return auth.respuesta;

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

  try {
    const creado = await Product.create(v.datos);
    return NextResponse.json({ ok: true, id: String(creado._id) }, { status: 201 });
  } catch (err) {
    if ((err as { code?: number }).code === 11000) {
      return NextResponse.json({ error: "Ya existe un producto con ese nombre" }, { status: 409 });
    }
    throw err;
  }
}
