import mongoose from "mongoose";

export interface DatosProducto {
  nombre: string;
  categoria: string; // id de la categoría
  precio: number;
  costo: number;
  stock: number;
  etiqueta?: string;
  descripcion?: string;
  imagen?: string;
  activo: boolean;
}

const MAX_IMAGEN = 600_000; // caracteres del data URI (~450 KB)

function texto(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function entero(v: unknown): number | null {
  const n = typeof v === "string" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) && n >= 0 && Number.isInteger(n) ? n : null;
}

/** Valida y limpia el cuerpo de una solicitud de producto. Devuelve los datos o un mensaje de error. */
export function validarProducto(body: unknown): { datos: DatosProducto } | { error: string } {
  if (typeof body !== "object" || body === null) return { error: "Solicitud inválida" };
  const b = body as Record<string, unknown>;

  const nombre = texto(b.nombre);
  if (!nombre) return { error: "El nombre es obligatorio" };
  if (nombre.length > 60) return { error: "El nombre es muy largo (máximo 60 caracteres)" };

  const categoria = texto(b.categoria);
  if (!mongoose.isValidObjectId(categoria)) return { error: "Selecciona una categoría" };

  const precio = entero(b.precio);
  if (precio === null || precio <= 0) return { error: "Ingresa un precio de venta válido" };

  const costo = entero(b.costo);
  if (costo === null) return { error: "Ingresa un costo válido" };

  const stock = entero(b.stock ?? 0);
  if (stock === null) return { error: "Las existencias deben ser un número entero" };

  const etiqueta = texto(b.etiqueta);
  if (etiqueta.length > 30) return { error: "La etiqueta es muy larga (máximo 30 caracteres)" };

  const descripcion = texto(b.descripcion);
  if (descripcion.length > 300) return { error: "La descripción es muy larga (máximo 300 caracteres)" };

  let imagen: string | undefined;
  if (typeof b.imagen === "string" && b.imagen) {
    if (!/^data:image\/(jpeg|png|webp);base64,/.test(b.imagen)) return { error: "Formato de imagen no válido" };
    if (b.imagen.length > MAX_IMAGEN) return { error: "La imagen es muy pesada" };
    imagen = b.imagen;
  }

  return {
    datos: {
      nombre,
      categoria,
      precio,
      costo,
      stock,
      etiqueta: etiqueta || undefined,
      descripcion: descripcion || undefined,
      imagen,
      activo: b.activo === undefined ? true : Boolean(b.activo),
    },
  };
}
