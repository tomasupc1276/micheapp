import { conectarDB } from "@/lib/db";
import { Config } from "@/models/Config";

/** Lee la configuración global. Si no existe, devuelve valores por defecto. */
export async function obtenerConfig() {
  await conectarDB();
  let config = await Config.findOne({ clave: "global" }).lean();
  
  if (!config) {
    // Si no hay config, la creamos con valores por defecto
    const nueva = await Config.create({ clave: "global" });
    config = nueva.toObject();
  }

  return {
    cantidadMesas: config.cantidadMesas ?? 10,
    divisa: config.divisa ?? "COP",
  };
}