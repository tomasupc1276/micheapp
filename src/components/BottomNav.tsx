"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, CircleDollarSign, LayoutGrid, Settings, TrendingUp, type LucideIcon } from "lucide-react";
import type { Rol } from "@/lib/auth";

type Item = { href: string; label: string; icon: LucideIcon };

// Barra inferior de cada rol (igual a los diseños; "Clientes" se eliminó del proyecto)
const ITEMS: Record<Rol, Item[]> = {
  admin: [
    { href: "/admin/inicio", label: "Inicio", icon: LayoutGrid },
    { href: "/admin/ventas", label: "Ventas", icon: CircleDollarSign },
    { href: "/admin/productos", label: "Productos", icon: Box },
    { href: "/admin/reportes", label: "Reportes", icon: TrendingUp },
  ],
  mesero: [
    { href: "/mesero/ventas", label: "Ventas", icon: CircleDollarSign },
    { href: "/mesero/reportes", label: "Reportes", icon: TrendingUp },
    { href: "/mesero/perfil", label: "Config.", icon: Settings },
  ],
};

export default function BottomNav({ rol }: { rol: Rol }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegación principal"
      className="safe-bottom fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-line bg-surface/95 backdrop-blur"
    >
      <ul className="flex items-stretch justify-around px-2 pt-2 pb-1">
        {ITEMS[rol].map(({ href, label, icon: Icon }) => {
          const activo = pathname === href || pathname.startsWith(href + "/");
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={activo ? "page" : undefined}
                className={`flex flex-col items-center gap-1 rounded-lg py-1.5 text-[11px] font-medium transition ${
                  activo ? "text-primary" : "text-muted"
                }`}
              >
                <Icon className="size-6" strokeWidth={activo ? 2.4 : 1.8} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
