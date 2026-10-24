"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Power } from "lucide-react";

/** Activa o desactiva un producto. Es reversible: el producto no se borra. */
export default function ToggleActivoButton({ id, activo }: { id: string; activo: boolean }) {
  const router = useRouter();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  async function cambiar() {
    setError("");
    setCargando(true);
    try {
      const res = await fetch(`/api/productos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activo: !activo }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "No se pudo cambiar el estado");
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
    <div>
      <button
        type="button"
        onClick={cambiar}
        disabled={cargando}
        className={`flex w-full items-center justify-center gap-2 rounded-2xl border py-4 font-semibold transition active:scale-[0.99] disabled:opacity-60 ${
          activo ? "border-danger/70 bg-danger/5 text-danger" : "border-primary/70 bg-primary-soft text-primary"
        }`}
      >
        <Power className="size-5" />
        {cargando ? "Guardando..." : activo ? "Desactivar producto" : "Activar producto"}
      </button>
      {error && (
        <p role="alert" className="mt-3 rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
