"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Vuelve a cargar los datos de la pantalla cada cierto tiempo (y al volver a la app),
 * para que se vea al instante cuando otra persona cobra o agrega algo.
 */
export default function AutoRefresh({ cadaSegundos = 15 }: { cadaSegundos?: number }) {
  const router = useRouter();

  useEffect(() => {
    const refrescar = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const intervalo = setInterval(refrescar, cadaSegundos * 1000);
    document.addEventListener("visibilitychange", refrescar);

    return () => {
      clearInterval(intervalo);
      document.removeEventListener("visibilitychange", refrescar);
    };
  }, [router, cadaSegundos]);

  return null;
}
