import { Schema, model, models, type Model } from "mongoose";

/** Contadores para numeraciones consecutivas (por ejemplo, el número de cada venta). */
interface ICounter {
  _id: string;
  seq: number;
}

const CounterSchema = new Schema<ICounter>({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

export const Counter: Model<ICounter> =
  (models.Counter as Model<ICounter>) || model<ICounter>("Counter", CounterSchema);
