"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

/** Anula una venta: la elimina y devuelve los productos al inventario (pide confirmación). */
export default function AnularButton({ id, titulo }: { id: string; titulo: string }) {
  const router = useRouter();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  async function anular() {
    if (!window.confirm(`¿Anular la venta "${titulo}"? Se eliminará y las existencias volverán al inventario.`)) return;

    setError("");
    setCargando(true);
    try {
      const res = await fetch(`/api/ventas/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "No se pudo anular la venta");
        return;
      }
      router.refresh();
    } catch {
      setError("No hay conexión con el servidor");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="text-right">
      <button
        type="button"
        onClick={anular}
        disabled={cargando}
        className="inline-flex items-center gap-1.5 py-1 text-xs font-semibold text-danger/90 disabled:opacity-60"
      >
        <Trash2 className="size-3.5" />
        {cargando ? "Anulando..." : "Anular venta"}
      </button>
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
}
