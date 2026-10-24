import { notFound } from "next/navigation";
import BackLink from "@/components/BackLink";
import PageHeader from "@/components/PageHeader";
import ProductForm from "@/components/ProductForm";
import { obtenerProducto } from "@/lib/productos";

export const dynamic = "force-dynamic";

export default async function EditarProductoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const producto = await obtenerProducto(id);
  if (!producto) notFound();

  return (
    <>
      <BackLink href={`/admin/productos/${producto.id}`} label="Volver al producto" />
      <PageHeader title="Editar producto" subtitle="Actualiza la información del producto." />
      <ProductForm modo="editar" inicial={producto} />
    </>
  );
}
