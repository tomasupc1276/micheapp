import { NextResponse } from "next/server";
import { exigirSesion } from "@/lib/session";
import { listarAbiertas } from "@/lib/ventas";

/**
 * Mesas con cuenta abierta (pendientes de cobro).
 * Las ven el admin y los meseros: cuando el admin cobra una cuenta, deja de aparecer aquí.
 */
export async function GET() {
  const auth = await exigirSesion();
  if (!auth.ok) return auth.respuesta;

  const abiertas = await listarAbiertas();
  return NextResponse.json({ abiertas });
}
