import { Counter } from "@/models/Counter";

/** Devuelve el siguiente número consecutivo (1, 2, 3...) para el contador indicado. */
export async function siguienteNumero(nombre: string): Promise<number> {
  const c = await Counter.findOneAndUpdate({ _id: nombre }, { $inc: { seq: 1 } }, { upsert: true, new: true });
  return c.seq;
}
