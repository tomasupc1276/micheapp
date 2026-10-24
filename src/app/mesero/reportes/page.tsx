import PageHeader from "@/components/PageHeader";
import MisVentasMesero from "@/components/MisVentasMesero";
import { getSesion } from "@/lib/session";
import { conectarDB } from "@/lib/db";
import { Sale } from "@/models/Sale";
import { inicioDeRango } from "@/lib/ventas";

export const dynamic = "force-dynamic";

export default async function MisVentasPage() {
  const sesion = await getSesion();
  if (!sesion) return null;

  await conectarDB();
  
  // Buscamos las ventas cobradas de HOY que pertenezcan a este mesero
  const ventasRaw = await Sale.find({
    mesero: sesion.sub,
    estado: "cobrado",
    createdAt: { $gte: inicioDeRango("hoy") }
  })
  .sort({ createdAt: -1 })
  .lean();

  // Transformamos los datos para que el componente los entienda fácilmente
  const ventas = ventasRaw.map((v) => ({
    id: String(v._id),
    numero: v.numero,
    tipo: v.tipo,
    mesa: v.mesa,
    articulos: v.items.reduce((sum, item) => sum + item.cantidad, 0),
    total: v.total,
    metodoPago: v.metodoPago,
    estado: v.estado,
    creado: v.createdAt.toISOString(),
    meseroNombre: sesion.nombre, // Ya sabemos que es él
  }));

  return (
    <>
      <PageHeader title="Mis Ventas" subtitle="Tus resultados de hoy" />
      <MisVentasMesero ventas={ventas as any} />
    </>
  );
}