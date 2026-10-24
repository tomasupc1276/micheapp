import PageHeader from "@/components/PageHeader";
import ProfileCard from "@/components/ProfileCard";
import LogoutButton from "@/components/LogoutButton";
import ConfigForm from "@/components/ConfigForm";
import { getSesion } from "@/lib/session";

export default async function AjustesPage() {
  const sesion = await getSesion();
  if (!sesion) return null; // el middleware ya redirige a /login

  return (
    <>
      <PageHeader title="Ajustes" subtitle="Administra tus preferencias de negocio" />
      <div className="space-y-5">
        <ProfileCard sesion={sesion} detalle="Administrador principal" />
        
        {/* Aquí va el formulario con las nuevas opciones */}
        <ConfigForm />

        <LogoutButton />
      </div>
    </>
  );
}