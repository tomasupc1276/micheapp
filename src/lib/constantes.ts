/** Cantidad de mesas del negocio (más adelante se podría mover a Ajustes). */
export const MESAS = 10;

export const METODOS_PAGO = ["efectivo", "transferencia", "tarjeta"] as const;
export type MetodoPago = (typeof METODOS_PAGO)[number];

export const ETIQUETA_PAGO: Record<MetodoPago, string> = {
  efectivo: "Efectivo",
  transferencia: "Transferencia",
  tarjeta: "Tarjeta",
};
