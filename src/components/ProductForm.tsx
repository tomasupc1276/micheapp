"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, ChevronRight, CircleDollarSign, Coins, FileText, Folder, Power, Save, Tag } from "lucide-react";
import CategoryPicker from "@/components/CategoryPicker";
import { reducirImagen } from "@/lib/imagen";
import { cop } from "@/lib/formato";
import type { ProductoDTO } from "@/lib/productos";

const soloDigitos = (v: string) => v.replace(/\D/g, "");

function Campo({ etiqueta, children }: { etiqueta: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-2 block text-sm text-ink/90">{etiqueta}</label>
      {children}
    </div>
  );
}

function Icono({ children }: { children: React.ReactNode }) {
  return (
    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-primary">{children}</span>
  );
}

/** Formulario compartido para crear y editar productos. */
export default function ProductForm({ modo, inicial }: { modo: "crear" | "editar"; inicial?: ProductoDTO }) {
  const router = useRouter();
  const archivoRef = useRef<HTMLInputElement>(null);

  const [nombre, setNombre] = useState(inicial?.nombre ?? "");
  const [categoria, setCategoria] = useState<{ id: string; nombre: string } | null>(
    inicial ? { id: inicial.categoriaId, nombre: inicial.categoriaNombre } : null
  );
  const [precio, setPrecio] = useState(inicial ? String(inicial.precio) : "");
  const [costo, setCosto] = useState(inicial ? String(inicial.costo) : "");
  const [stock, setStock] = useState(inicial ? String(inicial.stock) : "");
  const [etiqueta, setEtiqueta] = useState(inicial?.etiqueta ?? "");
  const [descripcion, setDescripcion] = useState(inicial?.descripcion ?? "");
  const [imagen, setImagen] = useState(inicial?.imagen ?? "");
  const [activo, setActivo] = useState(inicial?.activo ?? true);

  const [selectorAbierto, setSelectorAbierto] = useState(false);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function elegirImagen(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    e.target.value = ""; // permite volver a elegir el mismo archivo
    if (!archivo) return;
    setError("");
    try {
      setImagen(await reducirImagen(archivo));
    } catch {
      setError("No se pudo cargar la imagen. Prueba con otra foto.");
    }
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!categoria) {
      setError("Selecciona una categoría");
      return;
    }
    if (costo === "") {
      setError("Ingresa el costo del producto");
      return;
    }

    setGuardando(true);
    try {
      const res = await fetch(modo === "crear" ? "/api/productos" : `/api/productos/${inicial!.id}`, {
        method: modo === "crear" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre,
          categoria: categoria.id,
          precio,
          costo,
          stock: stock === "" ? 0 : stock,
          etiqueta,
          descripcion,
          imagen,
          activo,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "No se pudo guardar el producto");
        return;
      }
      router.push(`/admin/productos/${data.id}`);
      router.refresh();
    } catch {
      setError("No hay conexión con el servidor");
    } finally {
      setGuardando(false);
    }
  }

  // Utilidad por pieza (precio de venta - costo)
  const p = Number(precio);
  const c = Number(costo);
  const mostrarUtilidad = precio !== "" && costo !== "";
  const utilidad = p - c;
  const margen = p > 0 ? Math.round((utilidad / p) * 100) : 0;

  return (
    <>
    <form onSubmit={guardar} className="space-y-5">
      {/* Foto */}
      <input ref={archivoRef} type="file" accept="image/*" onChange={elegirImagen} className="hidden" />
      {imagen ? (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div
            role="img"
            aria-label="Vista previa del producto"
            className="h-44 w-full"
            style={{ backgroundImage: `url(${imagen})`, backgroundSize: "cover", backgroundPosition: "center" }}
          />
          <div className="flex divide-x divide-line text-sm font-semibold">
            <button type="button" onClick={() => archivoRef.current?.click()} className="flex-1 py-3 text-primary">
              Cambiar imagen
            </button>
            <button type="button" onClick={() => setImagen("")} className="flex-1 py-3 text-danger">
              Quitar
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => archivoRef.current?.click()}
          className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-primary/40 bg-primary-soft/40 px-6 py-8"
        >
          <Camera className="size-8 text-primary" />
          <span className="font-semibold">Agregar imagen</span>
          <span className="text-xs text-muted">Toca para subir una foto o selecciona desde tu galería</span>
        </button>
      )}

      <Campo etiqueta="Nombre del producto">
        <div className="relative">
          <Icono>
            <Tag className="size-5" />
          </Icono>
          <input
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
            maxLength={60}
            placeholder="Ej. Michelada Clásica"
            className="input"
          />
        </div>
      </Campo>

      <Campo etiqueta="Categoría">
        <button
          type="button"
          onClick={() => setSelectorAbierto(true)}
          className="relative flex w-full items-center rounded-xl border border-line bg-surface-2 py-3.5 pr-4 pl-11 text-left"
        >
          <Icono>
            <Folder className="size-5" />
          </Icono>
          <span className={`flex-1 truncate ${categoria ? "" : "text-[#5d6a86]"}`}>
            {categoria?.nombre ?? "Selecciona una categoría"}
          </span>
          <ChevronRight className="size-5 text-muted" />
        </button>
      </Campo>

      <div className="grid grid-cols-2 gap-3">
        <Campo etiqueta="Precio de venta">
          <div className="relative">
            <Icono>
              <CircleDollarSign className="size-5" />
            </Icono>
            <input
              value={precio}
              onChange={(e) => setPrecio(soloDigitos(e.target.value))}
              inputMode="numeric"
              required
              placeholder="Ej. 7000"
              className="input"
            />
          </div>
        </Campo>
        <Campo etiqueta="Costo del producto">
          <div className="relative">
            <Icono>
              <Coins className="size-5" />
            </Icono>
            <input
              value={costo}
              onChange={(e) => setCosto(soloDigitos(e.target.value))}
              inputMode="numeric"
              required
              placeholder="Ej. 3500"
              className="input"
            />
          </div>
        </Campo>
      </div>

      {mostrarUtilidad && (
        <p className={`-mt-2 text-xs ${utilidad < 0 ? "text-danger" : "text-muted"}`}>
          {utilidad < 0
            ? `Estás vendiendo por debajo del costo (${cop(utilidad)} por pieza).`
            : `Utilidad por pieza: ${cop(utilidad)} (${margen}% del precio).`}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Campo etiqueta="Existencias (pz)">
          <input
            value={stock}
            onChange={(e) => setStock(soloDigitos(e.target.value))}
            inputMode="numeric"
            placeholder="Ej. 24"
            className="input input--plain"
          />
        </Campo>
        <Campo etiqueta="Etiqueta (opcional)">
          <input
            value={etiqueta}
            onChange={(e) => setEtiqueta(e.target.value)}
            maxLength={30}
            placeholder="Ej. Chamoy"
            className="input input--plain"
          />
        </Campo>
      </div>

      <Campo etiqueta="Descripción (opcional)">
        <div className="relative">
          <span className="pointer-events-none absolute top-4 left-4 text-primary">
            <FileText className="size-5" />
          </span>
          <textarea
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            maxLength={300}
            rows={3}
            placeholder="Agrega una breve descripción del producto..."
            className="input resize-none"
          />
        </div>
      </Campo>

      {/* Interruptor activo */}
      <div className="flex items-center gap-3 rounded-xl border border-line bg-surface-2 px-4 py-3.5">
        <Power className="size-5 shrink-0 text-primary" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">Producto activo</p>
          <p className="text-xs text-muted">El producto estará disponible en el catálogo.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={activo}
          aria-label="Producto activo"
          onClick={() => setActivo((v) => !v)}
          className={`relative h-7 w-12 shrink-0 rounded-full transition ${activo ? "bg-primary" : "bg-line"}`}
        >
          <span
            className={`absolute top-0.5 size-6 rounded-full bg-white transition-all ${
              activo ? "left-[22px]" : "left-0.5"
            }`}
          />
        </button>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={guardando}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 font-semibold text-white shadow-[0_8px_30px_rgba(75,123,255,0.3)] transition active:scale-[0.99] disabled:opacity-60"
      >
        <Save className="size-5" />
        {guardando ? "Guardando..." : modo === "crear" ? "Guardar producto" : "Guardar cambios"}
      </button>
    </form>

    {/* Fuera del <form>: así los envíos del selector no activan el guardado del producto */}
    <CategoryPicker
      abierto={selectorAbierto}
      onCerrar={() => setSelectorAbierto(false)}
      seleccionadaId={categoria?.id ?? ""}
      onSeleccionar={(c) => {
        setCategoria(c);
        setError("");
      }}
      onEliminada={(id) => setCategoria((actual) => (actual?.id === id ? null : actual))}
    />
    </>
  );
}
