import { SignJWT, jwtVerify } from "jose";

// Este archivo solo usa `jose`, así que funciona tanto en el servidor como en
// el middleware (que corre en el "edge runtime").

export type Rol = "admin" | "mesero";

export interface Sesion {
  sub: string; // id del usuario en MongoDB
  nombre: string;
  email: string;
  rol: Rol;
}

export const COOKIE_SESION = "micheapp_token";
export const DURACION_SESION_SEG = 60 * 60 * 24 * 7; // 7 días

function clave() {
  const secreto = process.env.AUTH_SECRET;
  if (!secreto || secreto.length < 16) {
    throw new Error("Falta AUTH_SECRET (mínimo 16 caracteres). Revisa tu .env.local");
  }
  return new TextEncoder().encode(secreto);
}

export async function firmarSesion(sesion: Sesion): Promise<string> {
  return new SignJWT({ nombre: sesion.nombre, email: sesion.email, rol: sesion.rol })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(sesion.sub)
    .setIssuedAt()
    .setExpirationTime(`${DURACION_SESION_SEG}s`)
    .sign(clave());
}

export async function verificarSesion(token?: string): Promise<Sesion | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, clave());
    if (!payload.sub || (payload.rol !== "admin" && payload.rol !== "mesero")) return null;
    return {
      sub: payload.sub,
      nombre: String(payload.nombre ?? ""),
      email: String(payload.email ?? ""),
      rol: payload.rol,
    };
  } catch {
    return null;
  }
}

export function inicioPorRol(rol: Rol) {
  return rol === "admin" ? "/admin/inicio" : "/mesero/ventas";
}
