"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { cop } from "@/lib/formato";
import type { DiaVenta } from "@/lib/reportes";

/**
 * Gráfica de barras con las ventas de los últimos 7 días.
 * El tooltip muestra el total vendido y el número de ventas de cada día.
 */
export default function Chart7Dias({ datos }: { datos: DiaVenta[] }) {
  const maximo = Math.max(...datos.map((d) => d.total), 1); // evita división por 0

  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <div className="mb-4">
        <h2 className="text-sm font-semibold">Últimos 7 días</h2>
        <p className="mt-0.5 text-xs text-muted">Total vendido por día</p>
      </div>

      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={datos} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2a42" vertical={false} />
            <XAxis
              dataKey="dia"
              stroke="#8a94ab"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#8a94ab"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              domain={[0, maximo]}
              tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
            />
            <Tooltip
              cursor={{ fill: "rgba(75, 123, 255, 0.08)" }}
              contentStyle={{
                background: "#161d2f",
                border: "1px solid #1f2a42",
                borderRadius: "0.75rem",
                fontSize: "12px",
                color: "#eef2ff",
              }}
              labelStyle={{ color: "#8a94ab", marginBottom: 4 }}
              formatter={(value: number) => [cop(value), "Total"]}
            />
            <Bar dataKey="total" fill="#4b7bff" radius={[6, 6, 0, 0]} maxBarSize={32} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}