import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { conectarDB } from "@/lib/db";
import { User } from "@/models/User";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";

/**
 * Carga datos de prueba. SOLO funciona en desarrollo.
 * Abre http://localhost:3000/api/seed una vez después de configurar MongoDB.
 * Es seguro ejecutarlo varias veces: no duplica registros.
 */
export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "No disponible en producción" }, { status: 404 });
  }

  await conectarDB();

  // Usuarios de prueba
  const usuarios = [
    {
      nombre: "Eduardo Benítez",
      email: "admin@micheapp.com",
      password: "admin123",
      rol: "admin" as const,
    },
    {
      nombre: "Eduardo Benítez",
      email: "mesero@micheapp.com",
      password: "mesero123",
      rol: "mesero" as const,
      turno: "Tarde",
      horario: "14:00 - 22:00",
    },
  ];

  for (const u of usuarios) {
    const { password, ...resto } = u;
    await User.updateOne(
      { email: u.email },
      { $setOnInsert: { ...resto, passwordHash: await bcrypt.hash(password, 10) } },
      { upsert: true }
    );
  }

  // Categorías
  const nombresCat = ["Clásicas", "Mangoneadas", "Especiales", "Botanas"];
  const cats: Record<string, string> = {};
  for (const nombre of nombresCat) {
    const c = await Category.findOneAndUpdate(
      { nombre },
      { $setOnInsert: { nombre } },
      { upsert: true, new: true }
    );
    cats[nombre] = String(c._id);
  }

  // Productos (basados en las pantallas de Menú)
  const productos = [
    { nombre: "Clásica", categoria: "Clásicas", precio: 7000, costo: 3500, stock: 24, etiqueta: "Clásicas" },
    { nombre: "Argentina", categoria: "Mangoneadas", precio: 12000, costo: 6000, stock: 18, etiqueta: "Mangoneadas" },
    { nombre: "Mexicana", categoria: "Especiales", precio: 14000, costo: 7000, stock: 12, etiqueta: "Chamoy" },
    { nombre: "Hecha en Medellín", categoria: "Especiales", precio: 13000, costo: 6500, stock: 9, etiqueta: "Especiales" },
    { nombre: "Española", categoria: "Clásicas", precio: 10000, costo: 5000, stock: 22, etiqueta: "Pepino" },
    { nombre: "Colombiana", categoria: "Mangoneadas", precio: 12000, costo: 6000, stock: 0, etiqueta: "Tamarindo" },
  ];

  for (const p of productos) {
    await Product.updateOne(
      { nombre: p.nombre },
      { $setOnInsert: { ...p, categoria: cats[p.categoria], activo: true } },
      { upsert: true }
    );
  }

  return NextResponse.json({
    ok: true,
    mensaje: "Datos de prueba cargados",
    credenciales: [
      { rol: "admin", email: "admin@micheapp.com", password: "admin123" },
      { rol: "mesero", email: "mesero@micheapp.com", password: "mesero123" },
    ],
  });
}
