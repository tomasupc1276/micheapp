import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";

/**
 * Cada línea de la venta guarda una "foto" del nombre, precio y costo en el
 * momento de vender. Así, si el precio cambia después, las ventas viejas y los
 * reportes de utilidad no se alteran.
 */
const SaleItemSchema = new Schema(
  {
    producto: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    nombre: { type: String, required: true },
    precio: { type: Number, required: true, min: 0 },
    costo: { type: Number, required: true, min: 0 },
    cantidad: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const SaleSchema = new Schema(
  {
    numero: { type: Number, required: true, unique: true }, // consecutivo: Pedido #1042
    tipo: { type: String, enum: ["mesa", "llevar"], required: true },
    mesa: { type: Number }, // solo cuando tipo === "mesa"
    items: { type: [SaleItemSchema], validate: (v: unknown[]) => v.length > 0 },
    metodoPago: { type: String, enum: ["efectivo", "transferencia", "tarjeta"], required: true },
    total: { type: Number, required: true, min: 0 },
    estado: { type: String, enum: ["pendiente", "cobrado"], default: "cobrado" },
    mesero: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

SaleSchema.index({ createdAt: -1 });

export type ISale = InferSchemaType<typeof SaleSchema>;

export const Sale: Model<ISale> = (models.Sale as Model<ISale>) || model<ISale>("Sale", SaleSchema);
