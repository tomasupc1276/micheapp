"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";

/** Marca una venta pendiente como cobrada. */
export default function CobrarButton({ id }: { id: string }) {
  const router = useRouter();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  async function cobrar() {
    setError("");
    setCargando(true);
    try {
      const res = await fetch(`/api/ventas/${id}`, { method: "PATCH" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "No se pudo marcar como cobrado");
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
        onClick={cobrar}
        disabled={cargando}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-primary/70 bg-primary-soft py-2.5 text-sm font-semibold text-primary disabled:opacity-60"
      >
        <Check className="size-4" />
        {cargando ? "Guardando..." : "Marcar como cobrado"}
      </button>
      {error && <p className="mt-2 text-xs text-danger">{error}</p>}
    </div>
  );
}
