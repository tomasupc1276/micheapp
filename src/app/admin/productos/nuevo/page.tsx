import BackLink from "@/components/BackLink";
import PageHeader from "@/components/PageHeader";
import ProductForm from "@/components/ProductForm";

export default function NuevoProductoPage() {
  return (
    <>
      <BackLink href="/admin/productos" label="Volver al menú" />
      <PageHeader title="Nuevo producto" subtitle="Completa la información del producto para agregarlo al catálogo." />
      <ProductForm modo="crear" />
    </>
  );
}
