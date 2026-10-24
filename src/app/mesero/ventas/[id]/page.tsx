import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Plus } from "lucide-react";
import AutoRefresh from "@/components/AutoRefresh";
import SaleDetailView from "@/components/SaleDetailView";
import { obtenerVenta } from "@/lib/ventas";

export const dynamic = "force-dynamic";

/** Detalle de una mesa activa para el mesero: consumo actual y botón para agregar productos. */
export default async function DetalleMesaMeseroPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const v = await obtenerVenta(id);
  if (!v) notFound();

  // Si ya se cobró, la mesa se retira de la interfaz del mesero
  if (v.estado !== "pendiente") redirect("/mesero/ventas");

  return (
    <>
      <AutoRefresh />
      <SaleDetailView
        v={v}
        volverHref="/mesero/ventas"
        nota={
          v.tipo === "mesa"
            ? "Mesa activa: puedes seguir agregando productos hasta que se cobre."
            : "Pedido para llevar pendiente de cobro."
        }
      >
        {v.tipo === "mesa" && (
          <Link
            href={`/mesero/ventas/nueva?mesa=${v.mesa}`}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 font-semibold text-white shadow-[0_8px_30px_rgba(75,123,255,0.3)] transition active:scale-[0.99]"
          >
            <Plus className="size-5" />
            Agregar productos
          </Link>
        )}
      </SaleDetailView>
    </>
  );
}
