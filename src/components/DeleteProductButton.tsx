"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

/** Elimina el producto definitivamente (pide confirmación antes). */
export default function DeleteProductButton({ id, nombre }: { id: string; nombre: string }) {
  const router = useRouter();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  async function eliminar() {
    if (!window.confirm(`¿Eliminar "${nombre}" definitivamente? Esta acción no se puede deshacer.`)) return;

    setError("");
    setCargando(true);
    try {
      const res = await fetch(`/api/productos/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "No se pudo eliminar el producto");
        setCargando(false);
        return;
      }
      router.replace("/admin/productos");
      router.refresh();
    } catch {
      setError("No hay conexión con el servidor");
      setCargando(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={eliminar}
        disabled={cargando}
        className="flex w-full items-center justify-center gap-2 py-3 text-sm font-semibold text-danger/90 disabled:opacity-60"
      >
        <Trash2 className="size-4" />
        {cargando ? "Eliminando..." : "Eliminar producto"}
      </button>
      {error && (
        <p role="alert" className="mt-2 rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
