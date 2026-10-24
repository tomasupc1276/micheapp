import { NextResponse } from "next/server";
import { conectarDB } from "@/lib/db";
import { exigirSesion } from "@/lib/session";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";

/** Categorías con la cantidad de productos de cada una. */
export async function GET() {
  const auth = await exigirSesion();
  if (!auth.ok) return auth.respuesta;

  await conectarDB();
  const [categorias, conteos] = await Promise.all([
    Category.find().sort({ createdAt: 1 }).lean(),
    Product.aggregate<{ _id: unknown; n: number }>([{ $group: { _id: "$categoria", n: { $sum: 1 } } }]),
  ]);

  const porCategoria = new Map(conteos.map((c) => [String(c._id), c.n]));
  return NextResponse.json({
    categorias: categorias.map((c) => ({
      id: String(c._id),
      nombre: c.nombre,
      productos: porCategoria.get(String(c._id)) ?? 0,
    })),
  });
}

/** Crea una categoría (solo admin). */
export async function POST(req: Request) {
  const auth = await exigirSesion(["admin"]);
  if (!auth.ok) return auth.respuesta;

  const body = (await req.json().catch(() => null)) as { nombre?: unknown } | null;
  const nombre = typeof body?.nombre === "string" ? body.nombre.trim() : "";
  if (!nombre) return NextResponse.json({ error: "Escribe el nombre de la categoría" }, { status: 400 });
  if (nombre.length > 30) {
    return NextResponse.json({ error: "El nombre es muy largo (máximo 30 caracteres)" }, { status: 400 });
  }

  await conectarDB();
  try {
    const creada = await Category.create({ nombre });
    return NextResponse.json({ ok: true, categoria: { id: String(creada._id), nombre, productos: 0 } }, { status: 201 });
  } catch (err) {
    if ((err as { code?: number }).code === 11000) {
      return NextResponse.json({ error: "Ya existe una categoría con ese nombre" }, { status: 409 });
    }
    throw err;
  }
}
