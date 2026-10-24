"use client";

import { useEffect, useState } from "react";
import { formatearDinero } from "./formato";

export function useConfig() {
  const [divisa, setDivisa] = useState("COP");
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    fetch("/api/config")
      .then((res) => res.json())
      .then((data) => {
        if (data.config) {
          setDivisa(data.config.divisa);
        }
      })
      .catch(console.error)
      .finally(() => setCargando(false));
  }, []);

  // Retorna la función para formatear el dinero con la divisa actual
  const formatMoney = (valor: number) => formatearDinero(valor, divisa);

  return { divisa, cargando, formatMoney };
}