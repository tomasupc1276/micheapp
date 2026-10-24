"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export default function LogoutButton() {
  const router = useRouter();
  const [cargando, setCargando] = useState(false);

  async function salir() {
    setCargando(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={salir}
      disabled={cargando}
      className="flex w-full items-center justify-center gap-2 rounded-2xl border border-danger/70 bg-danger/5 py-4 font-semibold text-danger transition active:scale-[0.99] disabled:opacity-60"
    >
      <LogOut className="size-5" />
      {cargando ? "Cerrando..." : "Cerrar Sesión"}
    </button>
  );
}
