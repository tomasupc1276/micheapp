import BottomNav from "@/components/BottomNav";
import type { Rol } from "@/lib/auth";

/** Contenedor de todas las pantallas internas: ancho tipo celular + barra inferior. */
export default function AppShell({ rol, children }: { rol: Rol; children: React.ReactNode }) {
  return (
    <div className="relative mx-auto min-h-dvh max-w-md px-5 pt-6 pb-28">
      {children}
      <BottomNav rol={rol} />
    </div>
  );
}
