import { redirect } from "next/navigation";
import { inicioPorRol } from "@/lib/auth";
import { getSesion } from "@/lib/session";

// El middleware ya redirige "/", esto es solo un respaldo.
export default async function Home() {
  const sesion = await getSesion();
  redirect(sesion ? inicioPorRol(sesion.rol) : "/login");
}
