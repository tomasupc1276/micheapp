import Link from "next/link";
import { X } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SaleForm from "@/components/SaleForm";
import { getSesion } from "@/lib/session";
import { obtenerConfig } from "@/lib/config";

/**
 * Nueva orden del mesero. Si se llega desde "Agregar productos" de una mesa activa,
 * la URL trae ?mesa=N y esa mesa queda preseleccionada.
 */
export default async function NuevaOrdenPage({ searchParams }: { searchParams: Promise<{ mesa?: string }> }) {
  const [sesion, { mesa }, config] = await Promise.all([
    getSesion(), 
    searchParams,
    obtenerConfig()
  ]);

  const n = Number(mesa);
  const mesaInicial = Number.isInteger(n) && n >= 1 && n <= config.cantidadMesas ? n : undefined;

  return (
    <>
      <PageHeader
        title="Nueva Orden"
        subtitle={mesaInicial ? `Agregar productos a la Mesa ${mesaInicial}` : `Mesero: ${sesion?.nombre ?? ""}`}
        action={
          <Link
            href="/mesero/ventas"
            aria-label="Cerrar"
            className="flex size-10 items-center justify-center rounded-full text-primary"
          >
            <X className="size-6" />
          </Link>
        }
      />
      {/* Le pasamos la cantidad de mesas al formulario */}
      <SaleForm variante="mesero" mesaInicial={mesaInicial} totalMesas={config.cantidadMesas} />
    </>
  );
}