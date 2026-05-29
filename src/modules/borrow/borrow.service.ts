import mongoose from "mongoose";
import { AppError } from "../../utils/AppError.js";
import { BookModel } from "../books/book.model.js";
import { BorrowModel } from "./borrow.model.js";

const BORROW_DAYS = 14;

async function syncOverdueForQuery(filter: Record<string, unknown>) {
  const now = new Date();
  await BorrowModel.updateMany(
    {
      ...filter,
      status: "borrowed",
      dueDate: { $lt: now },
    },
    { $set: { status: "overdue" } }
  );
}

export async function borrowBook(userId: string, bookId: string) {
  if (!mongoose.isValidObjectId(bookId)) {
    throw new AppError("Invalid book id", 400);
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const book = await BookModel.findById(bookId).session(session);
    if (!book) {
      throw new AppError("Book not found", 404);
    }
    if (book.availableCopies <= 0) {
      throw new AppError("No copies available to borrow", 409);
    }

    const active = await BorrowModel.findOne({
      userId,
      bookId,
      status: { $in: ["borrowed", "overdue"] },
    }).session(session);

    if (active) {
      throw new AppError("You already have an active loan for this book", 409);
    }

    const borrowedAt = new Date();
    const dueDate = new Date(borrowedAt);
    dueDate.setDate(dueDate.getDate() + BORROW_DAYS);

    const [borrow] = await BorrowModel.create(
      [
        {
          userId,
          bookId,
          borrowedAt,
          dueDate,
          status: "borrowed" as const,
        },
      ],
      { session }
    );

    book.availableCopies -= 1;
    await book.save({ session });

    await session.commitTransaction();
    return borrow;
  } catch (e) {
    await session.abortTransaction();
    throw e;
  } finally {
    session.endSession();
  }
}

export async function returnBook(userId: string, borrowId: string) {
  if (!mongoose.isValidObjectId(borrowId)) {
    throw new AppError("Invalid borrow id", 400);
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const borrow = await BorrowModel.findById(borrowId).session(session);
    if (!borrow) {
      throw new AppError("Borrow record not found", 404);
    }
    if (borrow.userId.toString() !== userId) {
      throw new AppError("Forbidden", 403);
    }
    if (borrow.status === "returned" || borrow.returnedAt) {
      throw new AppError("Book already returned", 409);
    }

    const book = await BookModel.findById(borrow.bookId).session(session);
    if (!book) {
      throw new AppError("Book not found", 404);
    }

    const returnedAt = new Date();
    borrow.returnedAt = returnedAt;
    borrow.status = "returned";
    await borrow.save({ session });

    if (book.availableCopies < book.totalCopies) {
      book.availableCopies += 1;
    }
    await book.save({ session });

    await session.commitTransaction();
    return borrow;
  } catch (e) {
    await session.abortTransaction();
    throw e;
  } finally {
    session.endSession();
  }
}

export async function listMyBorrows(userId: string) {
  await syncOverdueForQuery({ userId });

  return BorrowModel.find({ userId })
    .populate("bookId", "title author isbn totalCopies availableCopies")
    .sort({ borrowedAt: -1 })
    .lean();
}

export async function listAllBorrows() {
  await syncOverdueForQuery({});

  return BorrowModel.find()
    .populate("userId", "name email")
    .populate("bookId", "title author isbn")
    .sort({ borrowedAt: -1 })
    .lean();
}
