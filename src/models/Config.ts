import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";

const ConfigSchema = new Schema(
  {
    // Solo habrá un documento de configuración (singleton)
    clave: { type: String, default: "global", unique: true },
    
    // Cantidad de mesas (por defecto 10)
    cantidadMesas: { type: Number, default: 10, min: 1, max: 100 },
    
    // Divisa de la moneda
    divisa: { type: String, enum: ["COP", "USD", "EUR", "MXN"], default: "COP" },
  },
  { timestamps: true }
);

export type IConfig = InferSchemaType<typeof ConfigSchema>;

export const Config: Model<IConfig> = (models.Config as Model<IConfig>) || model<IConfig>("Config", ConfigSchema);