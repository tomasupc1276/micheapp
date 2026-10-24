import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { conectarDB } from "@/lib/db";
import { exigirSesion } from "@/lib/session";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";

type Ctx = { params: Promise<{ id: string }> };

/**
 * Elimina una categoría (solo admin).
 * Si todavía tiene productos no se elimina, para no dejar productos sin categoría.
 */
export async function DELETE(_req: Request, { params }: Ctx) {
  const auth = await exigirSesion(["admin"]);
  if (!auth.ok) return auth.respuesta;

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "Categoría no encontrada" }, { status: 404 });
  }

  await conectarDB();

  const enUso = await Product.countDocuments({ categoria: id });
  if (enUso > 0) {
    return NextResponse.json(
      {
        error: `No se puede eliminar: tiene ${enUso} ${enUso === 1 ? "producto" : "productos"}. Cámbiales la categoría o elimínalos primero.`,
      },
      { status: 409 }
    );
  }

  const eliminada = await Category.findByIdAndDelete(id);
  if (!eliminada) return NextResponse.json({ error: "Categoría no encontrada" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
