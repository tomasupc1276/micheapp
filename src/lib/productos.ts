import mongoose from "mongoose";
import { conectarDB } from "@/lib/db";
import { Product } from "@/models/Product";
import "@/models/Category"; // registra el modelo para poder usar populate

/** Producto listo para mostrar (objeto simple, sin tipos de Mongo). */
export interface ProductoDTO {
  id: string;
  nombre: string;
  categoriaId: string;
  categoriaNombre: string;
  precio: number;
  costo: number;
  stock: number;
  etiqueta?: string;
  descripcion?: string;
  imagen?: string;
  activo: boolean;
  creado: string; // fecha ISO
}

type Crudo = {
  _id: mongoose.Types.ObjectId;
  nombre: string;
  categoria: { _id: mongoose.Types.ObjectId; nombre: string } | null;
  precio: number;
  costo: number;
  stock: number;
  etiqueta?: string;
  descripcion?: string;
  imagen?: string;
  activo: boolean;
  createdAt: Date;
};

function aDTO(p: Crudo): ProductoDTO {
  return {
    id: String(p._id),
    nombre: p.nombre,
    categoriaId: p.categoria ? String(p.categoria._id) : "",
    categoriaNombre: p.categoria?.nombre ?? "Sin categoría",
    precio: p.precio,
    costo: p.costo,
    stock: p.stock,
    etiqueta: p.etiqueta || undefined,
    descripcion: p.descripcion || undefined,
    imagen: p.imagen || undefined,
    activo: p.activo,
    creado: p.createdAt.toISOString(),
  };
}

export async function listarProductos(): Promise<ProductoDTO[]> {
  await conectarDB();
  const docs = await Product.find().populate("categoria", "nombre").sort({ createdAt: 1 }).lean();
  return (docs as unknown as Crudo[]).map(aDTO);
}

export async function obtenerProducto(id: string): Promise<ProductoDTO | null> {
  if (!mongoose.isValidObjectId(id)) return null;
  await conectarDB();
  const doc = await Product.findById(id).populate("categoria", "nombre").lean();
  return doc ? aDTO(doc as unknown as Crudo) : null;
}
