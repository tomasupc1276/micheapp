import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { conectarDB } from "@/lib/db";
import { User } from "@/models/User";
import { COOKIE_SESION, DURACION_SESION_SEG, firmarSesion, inicioPorRol } from "@/lib/auth";

export async function POST(req: Request) {
  let body: { nombre?: string; email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }

  const nombre = body.nombre?.trim();
  const email = body.email?.trim().toLowerCase();
  const password = body.password;

  if (!nombre || !email || !password) {
    return NextResponse.json({ error: "Todos los campos son obligatorios" }, { status: 400 });
  }

  if (password.length < 6) {
    return NextResponse.json({ error: "La contraseña debe tener al menos 6 caracteres" }, { status: 400 });
  }

  await conectarDB();

  // Verificar si el correo ya existe
  const existe = await User.findOne({ email });
  if (existe) {
    return NextResponse.json({ error: "Este correo ya está registrado" }, { status: 409 });
  }

  // Crear el usuario como admin (dueño del negocio)
  const passwordHash = await bcrypt.hash(password, 10);
  const nuevoUsuario = await User.create({
    nombre,
    email,
    passwordHash,
    rol: "admin",
    activo: true,
  });

  // Iniciar sesión automáticamente después de registrarse
  const token = await firmarSesion({
    sub: String(nuevoUsuario._id),
    nombre: nuevoUsuario.nombre,
    email: nuevoUsuario.email,
    rol: nuevoUsuario.rol,
  });

  const res = NextResponse.json({ ok: true, redirect: inicioPorRol(nuevoUsuario.rol) });
  res.cookies.set(COOKIE_SESION, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURACION_SESION_SEG,
  });
  return res;
}