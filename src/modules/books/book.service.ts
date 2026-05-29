import { AppError } from "../../utils/AppError.js";
import { BookModel } from "./book.model.js";

function assertCopyCounts(totalCopies: number, availableCopies: number) {
  if (!Number.isInteger(totalCopies) || totalCopies < 0) {
    throw new AppError("totalCopies must be a non-negative integer", 400);
  }
  if (!Number.isInteger(availableCopies) || availableCopies < 0) {
    throw new AppError("availableCopies must be a non-negative integer", 400);
  }
  if (availableCopies > totalCopies) {
    throw new AppError("availableCopies cannot exceed totalCopies", 400);
  }
}

export async function listBooks() {
  return BookModel.find().sort({ title: 1 }).lean();
}

export async function getBookById(id: string) {
  return BookModel.findById(id).lean();
}

export async function createBook(input: {
  title: string;
  author: string;
  isbn: string;
  totalCopies: number;
  availableCopies?: number;
}) {
  const totalCopies = input.totalCopies;
  const availableCopies =
    input.availableCopies !== undefined ? input.availableCopies : totalCopies;

  assertCopyCounts(totalCopies, availableCopies);

  return BookModel.create({
    title: input.title.trim(),
    author: input.author.trim(),
    isbn: input.isbn.trim(),
    totalCopies,
    availableCopies,
  });
}

export async function updateBook(
  id: string,
  input: Partial<{
    title: string;
    author: string;
    isbn: string;
    totalCopies: number;
    availableCopies: number;
  }>
) {
  const book = await BookModel.findById(id);
  if (!book) {
    throw new AppError("Book not found", 404);
  }

  if (input.title !== undefined) book.title = input.title.trim();
  if (input.author !== undefined) book.author = input.author.trim();
  if (input.isbn !== undefined) book.isbn = input.isbn.trim();

  const nextTotal = input.totalCopies ?? book.totalCopies;
  const nextAvailable = input.availableCopies ?? book.availableCopies;

  assertCopyCounts(nextTotal, nextAvailable);

  book.totalCopies = nextTotal;
  book.availableCopies = nextAvailable;

  await book.save();
  return book;
}

export async function deleteBook(id: string) {
  const book = await BookModel.findByIdAndDelete(id);
  if (!book) {
    throw new AppError("Book not found", 404);
  }
}
