"use client";

import { useState } from "react";
import { Calendar, Download, TrendingUp } from "lucide-react";
import { cop } from "@/lib/formato";
import type { VentaCategoria, TopProducto, DiaVenta } from "@/lib/reportes";

export default function ReportesAdmin({
  ingresos,
  categorias,
  topProductos,
  chartDatos,
}: {
  ingresos: number;
  categorias: VentaCategoria[];
  topProductos: TopProducto[];
  chartDatos: DiaVenta[];
}) {
  const [rango, setRango] = useState("mes");

  // El total máximo para calcular el ancho de las barras de categoría
  const maxCat = Math.max(...categorias.map((c) => c.total), 1);
  
  // El total máximo para la mini gráfica de ingresos
  const maxChart = Math.max(...chartDatos.map((d) => d.total), 1);

  function descargarPDF() {
    // Guardamos el título original de la página
    const tituloOriginal = document.title;
    document.title = `Reporte_MicheApp_${new Date().toISOString().split('T')[0]}`;
    
    // Abrimos el diálogo de impresión nativo
    window.print();
    
    // Restauramos el título
    document.title = tituloOriginal;
  }

  return (
    <div className="space-y-6">
      {/* Selector de Fecha (Visual por ahora) */}
      <div className="flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Calendar className="size-4 text-primary" />
          <span>Este Mes</span>
        </div>
        <button className="text-xs font-semibold text-primary hover:underline">Cambiar</button>
      </div>

      {/* Ingresos Totales y Mini Gráfica */}
      <div>
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">Ingresos totales del período</p>
        <p className="mt-1 text-3xl font-bold text-primary">{cop(ingresos)} COP</p>
        
        <div className="mt-4 flex h-24 items-end gap-2 rounded-xl border border-line bg-surface p-4">
          {chartDatos.map((d, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-2">
              <div 
                className="w-full rounded-t-sm bg-primary transition-all" 
                style={{ height: `${(d.total / maxChart) * 100}%`, minHeight: d.total > 0 ? "4px" : "0px" }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Ventas por Categoría */}
      <div>
        <p className="mb-3 text-sm font-semibold">Ventas por categoría</p>
        <div className="space-y-4 rounded-xl border border-line bg-surface p-4">
          {categorias.length === 0 ? (
            <p className="text-xs text-muted">No hay ventas en este período.</p>
          ) : (
            categorias.map((c, i) => {
              // Colores alternados para las barras
              const colores = ["bg-primary", "bg-warn", "bg-danger", "bg-ok"];
              const color = colores[i % colores.length];
              
              return (
                <div key={c.categoria}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium">{c.categoria}</span>
                    <span className="font-bold">{cop(c.total)}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
                    <div 
                      className={`h-full rounded-full ${color}`} 
                      style={{ width: `${(c.total / maxCat) * 100}%` }} 
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Micheladas más vendidas */}
      <div>
        <p className="mb-3 text-sm font-semibold">Micheladas más vendidas</p>
        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {topProductos.length === 0 ? (
            <p className="p-4 text-xs text-muted">No hay ventas en este período.</p>
          ) : (
            topProductos.map((p, i) => (
              <div key={p.nombre} className="flex items-center gap-3 p-4">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary-soft text-xs font-bold text-primary">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{p.nombre}</p>
                  <p className="text-xs text-muted">{p.cantidad} unidades</p>
                </div>
                <span className="shrink-0 text-sm font-bold text-primary">{cop(p.ingreso)}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Botón de Exportar PDF */}
      <button
        onClick={descargarPDF}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-primary/40 bg-primary-soft py-4 font-semibold text-primary transition active:scale-[0.99]"
      >
        <Download className="size-5" />
        Exportar reporte a PDF
      </button>
    </div>
  );
}