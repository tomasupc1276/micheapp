import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIE_SESION, verificarSesion, type Rol, type Sesion } from "@/lib/auth";

/** Devuelve la sesión del usuario actual (o null) desde componentes y rutas del servidor. */
export async function getSesion(): Promise<Sesion | null> {
  const jar = await cookies();
  return verificarSesion(jar.get(COOKIE_SESION)?.value);
}

/**
 * Para las rutas de la API: exige sesión (y opcionalmente un rol).
 * Uso:
 *   const auth = await exigirSesion(["admin"]);
 *   if (!auth.ok) return auth.respuesta;
 *   const sesion = auth.sesion;
 */
export async function exigirSesion(
  roles?: Rol[]
): Promise<{ ok: true; sesion: Sesion } | { ok: false; respuesta: NextResponse }> {
  const sesion = await getSesion();
  if (!sesion) {
    return { ok: false, respuesta: NextResponse.json({ error: "No autenticado" }, { status: 401 }) };
  }
  if (roles && !roles.includes(sesion.rol)) {
    return { ok: false, respuesta: NextResponse.json({ error: "No tienes permiso" }, { status: 403 }) };
  }
  return { ok: true, sesion };
}
