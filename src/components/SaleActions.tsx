"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Trash2 } from "lucide-react";

/** Botones del detalle de una venta: marcar como cobrada (si está pendiente) y anular. */
export default function SaleActions({
  id,
  titulo,
  pendiente,
}: {
  id: string;
  titulo: string;
  pendiente: boolean;
}) {
  const router = useRouter();
  const [accion, setAccion] = useState<"cobrar" | "anular" | null>(null);
  const [error, setError] = useState("");

  async function cobrar() {
    setError("");
    setAccion("cobrar");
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
      setAccion(null);
    }
  }

  async function anular() {
    if (!window.confirm(`¿Anular la venta "${titulo}"? Se eliminará y las existencias volverán al inventario.`)) return;

    setError("");
    setAccion("anular");
    try {
      const res = await fetch(`/api/ventas/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "No se pudo anular la venta");
        setAccion(null);
        return;
      }
      router.replace("/admin/ventas");
      router.refresh();
    } catch {
      setError("No hay conexión con el servidor");
      setAccion(null);
    }
  }

  return (
    <div className="space-y-3">
      {pendiente && (
        <button
          type="button"
          onClick={cobrar}
          disabled={accion !== null}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 font-semibold text-white shadow-[0_8px_30px_rgba(75,123,255,0.3)] transition active:scale-[0.99] disabled:opacity-60"
        >
          <Check className="size-5" />
          {accion === "cobrar" ? "Guardando..." : "Marcar como cobrado"}
        </button>
      )}

      <button
        type="button"
        onClick={anular}
        disabled={accion !== null}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-danger/70 bg-danger/5 py-4 font-semibold text-danger transition active:scale-[0.99] disabled:opacity-60"
      >
        <Trash2 className="size-5" />
        {accion === "anular" ? "Anulando..." : "Anular venta"}
      </button>

      {error && (
        <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
