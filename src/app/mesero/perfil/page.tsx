import PageHeader from "@/components/PageHeader";
import Placeholder from "@/components/Placeholder";
import ProfileCard from "@/components/ProfileCard";
import LogoutButton from "@/components/LogoutButton";
import { getSesion } from "@/lib/session";

export default async function PerfilPage() {
  const sesion = await getSesion();
  if (!sesion) return null; // el middleware ya redirige a /login

  return (
    <>
      <PageHeader title="Mi Perfil" subtitle="Gestiona tus ajustes de mesero" />
      <div className="space-y-5">
        <ProfileCard sesion={sesion} detalle="Mesero asignado" />
        <Placeholder texto="Aquí irán tus preferencias personales (notificaciones y horario de hoy)." />
        <LogoutButton />
      </div>
    </>
  );
}
