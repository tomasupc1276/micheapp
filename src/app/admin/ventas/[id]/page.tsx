import { notFound } from "next/navigation";
import SaleActions from "@/components/SaleActions";
import SaleDetailView from "@/components/SaleDetailView";
import { obtenerVenta } from "@/lib/ventas";

export const dynamic = "force-dynamic";

export default async function DetalleVentaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const v = await obtenerVenta(id);
  if (!v) notFound();

  const titulo = v.tipo === "mesa" ? `Mesa ${v.mesa}` : `Pedido #${v.numero}`;
  const pendiente = v.estado === "pendiente";

  return (
    <SaleDetailView
      v={v}
      volverHref="/admin/ventas"
      nota={
        pendiente && v.tipo === "mesa"
          ? "Mesa activa: el mesero puede seguir agregando productos hasta que se cobre."
          : undefined
      }
    >
      <SaleActions id={v.id} titulo={titulo} pendiente={pendiente} />
    </SaleDetailView>
  );
}
