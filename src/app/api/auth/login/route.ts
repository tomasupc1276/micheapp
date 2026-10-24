import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { conectarDB } from "@/lib/db";
import { User } from "@/models/User";
import { COOKIE_SESION, DURACION_SESION_SEG, firmarSesion, inicioPorRol } from "@/lib/auth";

export async function POST(req: Request) {
  let body: { email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }

  const email = body.email?.trim().toLowerCase();
  const password = body.password;
  if (!email || !password) {
    return NextResponse.json({ error: "Ingresa tu correo y contraseña" }, { status: 400 });
  }

  await conectarDB();
  const usuario = await User.findOne({ email, activo: true });

  // Mismo mensaje si el correo no existe o la clave está mal (no revelar cuál falló)
  const valido = usuario && (await bcrypt.compare(password, usuario.passwordHash));
  if (!usuario || !valido) {
    return NextResponse.json({ error: "Correo o contraseña incorrectos" }, { status: 401 });
  }

  const token = await firmarSesion({
    sub: String(usuario._id),
    nombre: usuario.nombre,
    email: usuario.email,
    rol: usuario.rol,
  });

  const res = NextResponse.json({ ok: true, rol: usuario.rol, redirect: inicioPorRol(usuario.rol) });
  res.cookies.set(COOKIE_SESION, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURACION_SESION_SEG,
  });
  return res;
}
