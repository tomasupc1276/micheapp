import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";

const ProductSchema = new Schema(
  {
    nombre: { type: String, required: true, unique: true, trim: true },
    categoria: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    precio: { type: Number, required: true, min: 0 }, // precio de venta (COP)
    costo: { type: Number, required: true, min: 0 }, // costo del producto (COP)
    stock: { type: Number, default: 0, min: 0 }, // existencias en piezas ("pz")
    etiqueta: { type: String, trim: true }, // ej. "Chamoy", "Pepino" (se ve en la tarjeta del menú)
    descripcion: { type: String, trim: true },
    imagen: { type: String }, // URL o data URI
    activo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export type IProduct = InferSchemaType<typeof ProductSchema>;

export const Product: Model<IProduct> =
  (models.Product as Model<IProduct>) || model<IProduct>("Product", ProductSchema);
