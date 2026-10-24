import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";

const CategorySchema = new Schema(
  {
    nombre: { type: String, required: true, unique: true, trim: true },
  },
  { timestamps: true }
);

export type ICategory = InferSchemaType<typeof CategorySchema>;

export const Category: Model<ICategory> =
  (models.Category as Model<ICategory>) || model<ICategory>("Category", CategorySchema);
