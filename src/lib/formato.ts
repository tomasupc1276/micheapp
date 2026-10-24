/** Dinero en pesos colombianos: 7000 -> "$7.000" */
export function cop(valor: number): string {
  return "$" + Math.round(valor).toLocaleString("es-CO");
}

/** Fecha corta con hora, en hora de Colombia: "12 abr 2025, 10:24" */
export function fechaHora(iso: string): string {
  return new Intl.DateTimeFormat("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "America/Bogota",
  })
    .format(new Date(iso))
    .replace(".", "");
}

/** Tiempo transcurrido: "Hace 10 min", "Hace 2 hrs"; pasadas 24 h, la fecha completa. */
export function hace(iso: string): string {
  const min = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return "Hace un momento";
  if (min < 60) return `Hace ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `Hace ${h} ${h === 1 ? "hora" : "hrs"}`;
  return fechaHora(iso);
}

/**
 * Color de respaldo para productos sin foto: se calcula a partir del nombre,
 * así cada producto siempre tiene el mismo color.
 */
export function colorDeProducto(nombre: string): string {
  let h = 0;
  for (const c of nombre) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `linear-gradient(135deg, hsl(${h} 45% 24%), hsl(${(h + 40) % 360} 50% 16%))`;
}

// Variable global para la divisa actual
export let divisaActual = "COP";

export function setDivisaActual(nuevaDivisa: string) {
  divisaActual = nuevaDivisa;
}
/**
 * Formatea el dinero según la divisa configurada.
 * Ej: 7000 -> "$7.000" (COP), "$7,000" (USD), "€7.000" (EUR)
 */
export function formatearDinero(valor: number, divisa: string = divisaActual): string {
  const locales: Record<string, string> = {
    COP: "es-CO",
    USD: "en-US",
    EUR: "de-DE",
    MXN: "es-MX"
  };
  
  try {
    return new Intl.NumberFormat(locales[divisa] || "es-CO", {
      style: "currency",
      currency: divisa,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(valor);
  } catch {
    return "$" + Math.round(valor).toLocaleString("es-CO");
  }
}