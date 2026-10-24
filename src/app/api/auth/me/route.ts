import { NextResponse } from "next/server";
import { getSesion } from "@/lib/session";

export async function GET() {
  const sesion = await getSesion();
  if (!sesion) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  return NextResponse.json({ usuario: sesion });
}
