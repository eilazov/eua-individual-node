import mongoose, { Schema, type InferSchemaType } from "mongoose";

const borrowSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    bookId: { type: Schema.Types.ObjectId, ref: "Book", required: true, index: true },
    borrowedAt: { type: Date, required: true, default: () => new Date() },
    dueDate: { type: Date, required: true },
    returnedAt: { type: Date, default: null },
    status: {
      type: String,
      enum: ["borrowed", "returned", "overdue"],
      required: true,
      default: "borrowed",
    },
  },
  { timestamps: true }
);

export type BorrowDocument = InferSchemaType<typeof borrowSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const BorrowModel = mongoose.model("Borrow", borrowSchema);
