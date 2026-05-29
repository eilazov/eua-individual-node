import mongoose, { Schema, type InferSchemaType } from "mongoose";

const bookSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    isbn: { type: String, required: true, unique: true, trim: true },
    totalCopies: { type: Number, required: true, min: 0 },
    availableCopies: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

export type BookDocument = InferSchemaType<typeof bookSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const BookModel = mongoose.model("Book", bookSchema);
