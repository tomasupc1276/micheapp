import Link from "next/link";
import { X } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SaleForm from "@/components/SaleForm";
import { obtenerConfig } from "@/lib/config";

export default async function NuevaVentaPage() {
  const config = await obtenerConfig();

  return (
    <>
      <PageHeader
        title="Nueva venta"
        subtitle="Registrar venta de micheladas"
        action={
          <Link
            href="/admin/ventas"
            aria-label="Cerrar"
            className="flex size-10 items-center justify-center rounded-full text-primary"
          >
            <X className="size-6" />
          </Link>
        }
      />
      <SaleForm variante="admin" totalMesas={config.cantidadMesas} />
    </>
  );
}