import { NextResponse } from "next/server";
import { conectarDB } from "@/lib/db";
import { exigirSesion } from "@/lib/session";
import { Config } from "@/models/Config";

/** Lee la configuración global. Si no existe, la crea con valores por defecto. */
export async function GET() {
  const auth = await exigirSesion();
  if (!auth.ok) return auth.respuesta;

  await conectarDB();
  
  let config = await Config.findOne({ clave: "global" });
  if (!config) {
    config = await Config.create({ clave: "global" });
  }

  return NextResponse.json({ config });
}

/** Actualiza la configuración (solo admin). */
export async function PUT(req: Request) {
  const auth = await exigirSesion(["admin"]);
  if (!auth.ok) return auth.respuesta;

  let body: { cantidadMesas?: number; divisa?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }

  await conectarDB();

  const config = await Config.findOneAndUpdate(
    { clave: "global" },
    { 
      $set: { 
        ...(body.cantidadMesas && { cantidadMesas: body.cantidadMesas }),
        ...(body.divisa && { divisa: body.divisa })
      } 
    },
    { new: true, upsert: true }
  );

  return NextResponse.json({ ok: true, config });
}