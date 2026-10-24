import PageHeader from "@/components/PageHeader";
import ReportesAdmin from "@/components/ReportesAdmin";
import { resumenHoy, ventasPorCategoria, topProductos, ventasUltimos7Dias } from "@/lib/reportes";

export const dynamic = "force-dynamic";

export default async function ReportesAdminPage() {
  // Para este ejemplo, estamos trayendo datos del mes
  // (Luego podemos hacer que el selector de fecha funcione con la URL)
  const [resumen, categorias, top, chart] = await Promise.all([
    resumenHoy(), // Idealmente debería ser resumenMes()
    ventasPorCategoria("mes"),
    topProductos("mes", 3),
    ventasUltimos7Dias(),
  ]);

  return (
    <>
      <PageHeader title="Reportes" subtitle="Rendimiento e inteligencia de micheladas" />
      <ReportesAdmin 
        ingresos={resumen.totalVendido} 
        categorias={categorias} 
        topProductos={top} 
        chartDatos={chart} 
      />
    </>
  );
}