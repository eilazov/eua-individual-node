import type { Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../../utils/AppError.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  createBook,
  deleteBook,
  getBookById,
  listBooks,
  updateBook,
} from "./book.service.js";

const createSchema = z.object({
  title: z.string().min(1).max(200),
  author: z.string().min(1).max(200),
  isbn: z.string().min(1).max(32),
  totalCopies: z.number().int().min(0),
  availableCopies: z.number().int().min(0).optional(),
});

const updateSchema = createSchema.partial();

export const list = asyncHandler(async (_req: Request, res: Response) => {
  const books = await listBooks();
  res.json({ success: true, data: books });
});

export const getById = asyncHandler(async (req: Request, res: Response) => {
  const book = await getBookById(req.params.id);
  if (!book) {
    throw new AppError("Book not found", 404);
  }
  res.json({ success: true, data: book });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const body = createSchema.parse(req.body);
  const book = await createBook(body);
  res.status(201).json({ success: true, data: book });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const body = updateSchema.parse(req.body);
  if (Object.keys(body).length === 0) {
    throw new AppError("No fields to update", 400);
  }
  const book = await updateBook(req.params.id, body);
  res.json({ success: true, data: book });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await deleteBook(req.params.id);
  res.status(204).send();
});
