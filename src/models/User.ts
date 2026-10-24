import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";

const UserSchema = new Schema(
  {
    nombre: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    rol: { type: String, enum: ["admin", "mesero"], required: true },
    // Solo para meseros (ej. "Tarde"); se muestra en el perfil
    turno: { type: String, trim: true },
    horario: { type: String, trim: true }, // ej. "14:00 - 22:00"
    activo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export type IUser = InferSchemaType<typeof UserSchema>;

export const User: Model<IUser> = (models.User as Model<IUser>) || model<IUser>("User", UserSchema);
