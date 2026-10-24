"use client";

import { useEffect, useState } from "react";
import { Circle, CircleDot, Folder, Plus, Trash2, X } from "lucide-react";

export interface Categoria {
  id: string;
  nombre: string;
  productos: number;
}

/**
 * Hoja inferior para elegir la categoría de un producto.
 * Permite crear una categoría nueva y eliminar las que no tengan productos.
 *
 * Importante: este componente NO usa <form>, porque se muestra desde dentro de
 * otra pantalla con formulario y los formularios anidados se interfieren entre sí.
 */
export default function CategoryPicker({
  abierto,
  onCerrar,
  seleccionadaId,
  onSeleccionar,
  onEliminada,
}: {
  abierto: boolean;
  onCerrar: () => void;
  seleccionadaId: string;
  onSeleccionar: (c: { id: string; nombre: string }) => void;
  onEliminada?: (id: string) => void;
}) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [creando, setCreando] = useState(false);
  const [nombreNueva, setNombreNueva] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [eliminandoId, setEliminandoId] = useState<string | null>(null);

  // Cada vez que se abre, trae las categorías actualizadas
  useEffect(() => {
    if (!abierto) return;
    let cancelado = false;
    setCargando(true);
    setError("");
    setCreando(false);
    setNombreNueva("");

    fetch("/api/categorias")
      .then((r) => r.json())
      .then((d) => {
        if (!cancelado) setCategorias(d.categorias ?? []);
      })
      .catch(() => {
        if (!cancelado) setError("No se pudieron cargar las categorías");
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });

    return () => {
      cancelado = true;
    };
  }, [abierto]);

  async function crearCategoria() {
    const nombre = nombreNueva.trim();
    if (!nombre || guardando) return;

    setError("");
    setGuardando(true);
    try {
      const res = await fetch("/api/categorias", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "No se pudo crear la categoría");
        return;
      }
      // La categoría recién creada queda seleccionada y se cierra la hoja
      onSeleccionar({ id: data.categoria.id, nombre: data.categoria.nombre });
      onCerrar();
    } catch {
      setError("No hay conexión con el servidor");
    } finally {
      setGuardando(false);
    }
  }

  async function eliminarCategoria(c: Categoria) {
    if (!window.confirm(`¿Eliminar la categoría "${c.nombre}"?`)) return;

    setError("");
    setEliminandoId(c.id);
    try {
      const res = await fetch(`/api/categorias/${c.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "No se pudo eliminar la categoría");
        return;
      }
      setCategorias((prev) => prev.filter((x) => x.id !== c.id));
      onEliminada?.(c.id);
    } catch {
      setError("No hay conexión con el servidor");
    } finally {
      setEliminandoId(null);
    }
  }

  if (!abierto) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60" onClick={onCerrar}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Seleccionar categoría"
        onClick={(e) => e.stopPropagation()}
        className="safe-bottom max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-line bg-surface px-5 pt-3 pb-6"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />

        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Seleccionar categoría</h2>
            <p className="mt-1 text-sm text-muted">Elige una categoría para este producto.</p>
          </div>
          <button type="button" onClick={onCerrar} aria-label="Cerrar" className="text-muted">
            <X className="size-6" />
          </button>
        </div>

        {cargando ? (
          <p className="py-8 text-center text-sm text-muted">Cargando...</p>
        ) : categorias.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">Aún no hay categorías. Crea la primera.</p>
        ) : (
          <ul className="space-y-2.5">
            {categorias.map((c) => {
              const activa = c.id === seleccionadaId;
              return (
                <li key={c.id} className="flex items-stretch gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSeleccionar({ id: c.id, nombre: c.nombre });
                      onCerrar();
                    }}
                    className={`flex min-w-0 flex-1 items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition ${
                      activa ? "border-primary bg-primary-soft" : "border-line bg-surface-2"
                    }`}
                  >
                    <Folder className="size-5 shrink-0 text-primary" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{c.nombre}</span>
                      <span className="block text-xs text-muted">
                        {c.productos} {c.productos === 1 ? "producto" : "productos"}
                      </span>
                    </span>
                    {activa ? (
                      <CircleDot className="size-5 shrink-0 text-primary" />
                    ) : (
                      <Circle className="size-5 shrink-0 text-muted" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => eliminarCategoria(c)}
                    disabled={eliminandoId === c.id}
                    aria-label={`Eliminar categoría ${c.nombre}`}
                    className="flex w-12 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-2 text-danger transition active:scale-95 disabled:opacity-50"
                  >
                    <Trash2 className="size-5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {error && (
          <p role="alert" className="mt-4 rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
            {error}
          </p>
        )}

        {creando ? (
          <div className="mt-5 space-y-3">
            <input
              autoFocus
              value={nombreNueva}
              onChange={(e) => setNombreNueva(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  crearCategoria();
                }
              }}
              maxLength={30}
              placeholder="Nombre de la categoría"
              className="input input--plain"
            />
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setCreando(false);
                  setNombreNueva("");
                  setError("");
                }}
                className="flex-1 rounded-xl border border-line py-3 font-semibold text-muted"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={crearCategoria}
                disabled={guardando || !nombreNueva.trim()}
                className="flex-1 rounded-xl bg-primary py-3 font-semibold text-white disabled:opacity-50"
              >
                {guardando ? "Creando..." : "Crear"}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setCreando(true)}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-primary/70 py-3.5 font-semibold text-primary"
          >
            <Plus className="size-5" />
            Nueva categoría
          </button>
        )}
      </div>
    </div>
  );
}
