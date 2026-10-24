"use client";

import { useState, useEffect } from "react";
import { Save, Store, Coins, FileText } from "lucide-react";

export default function ConfigForm() {
  const [mesas, setMesas] = useState<number>(10);
  const [divisa, setDivisa] = useState<string>("COP");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");

  // Cargar la configuración actual
  useEffect(() => {
    fetch("/api/config")
      .then((res) => res.json())
      .then((data) => {
        if (data.config) {
          setMesas(data.config.cantidadMesas);
          setDivisa(data.config.divisa);
        }
      })
      .catch(console.error)
      .finally(() => setCargando(false));
  }, []);

  async function guardar() {
    setGuardando(true);
    setMensaje("");
    try {
      const res = await fetch("/api/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cantidadMesas: mesas, divisa }),
      });
      if (res.ok) {
        setMensaje("Configuración guardada correctamente.");
      } else {
        setMensaje("Error al guardar.");
      }
    } catch {
      setMensaje("Error de conexión.");
    } finally {
      setGuardando(false);
    }
  }

  if (cargando) return <div className="text-sm text-muted">Cargando configuración...</div>;

  return (
    <div className="space-y-5">
      {/* Configuración General */}
      <div>
        <h2 className="mb-3 text-xs font-semibold tracking-wide text-muted uppercase">Configuración General</h2>
        <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          
          {/* Cantidad de mesas */}
          <div className="flex items-center justify-between gap-3 px-4 py-4">
            <div className="flex items-center gap-3">
              <Store className="size-5 text-primary" />
              <span className="text-sm font-medium">Cantidad de mesas</span>
            </div>
            <input
              type="number"
              min="1"
              max="100"
              value={mesas}
              onChange={(e) => setMesas(Number(e.target.value))}
              className="w-20 rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-center text-sm font-bold outline-none focus:border-primary"
            />
          </div>

          {/* Divisa */}
          <div className="flex items-center justify-between gap-3 px-4 py-4">
            <div className="flex items-center gap-3">
              <Coins className="size-5 text-primary" />
              <span className="text-sm font-medium">Divisa de la moneda</span>
            </div>
            <select
              value={divisa}
              onChange={(e) => setDivisa(e.target.value)}
              className="rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-sm font-bold outline-none focus:border-primary"
            >
              <option value="COP">COP ($)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="MXN">MXN ($)</option>
            </select>
          </div>
        </div>
      </div>

      {mensaje && <p className="text-sm font-medium text-primary">{mensaje}</p>}

      <button
        onClick={guardar}
        disabled={guardando}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 font-semibold text-white shadow-[0_8px_30px_rgba(75,123,255,0.3)] transition active:scale-[0.99] disabled:opacity-60"
      >
        <Save className="size-5" />
        {guardando ? "Guardando..." : "Guardar cambios"}
      </button>

      {/* Exportación (Placeholder visual por ahora) */}
      <div>
        <h2 className="mb-3 mt-8 text-xs font-semibold tracking-wide text-muted uppercase">Reportes</h2>
        <button className="flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-4 transition hover:bg-surface-2">
          <div className="flex items-center gap-3">
            <FileText className="size-5 text-primary" />
            <span className="text-sm font-medium">Exportar reportes de venta</span>
          </div>
          <span className="text-xs text-muted">Formatos .csv y .pdf</span>
        </button>
      </div>
    </div>
  );
}