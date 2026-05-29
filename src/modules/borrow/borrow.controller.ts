import type { Request, Response } from "express";
import { AppError } from "../../utils/AppError.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  borrowBook,
  listAllBorrows,
  listMyBorrows,
  returnBook,
} from "./borrow.service.js";

export const borrow = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }
  const record = await borrowBook(req.user.id, req.params.bookId);
  res.status(201).json({ success: true, data: record });
});

export const returnBorrowed = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }
  const record = await returnBook(req.user.id, req.params.borrowId);
  res.json({ success: true, data: record });
});

export const myBorrows = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }
  const list = await listMyBorrows(req.user.id);
  res.json({ success: true, data: list });
});

export const allBorrows = asyncHandler(async (_req: Request, res: Response) => {
  const list = await listAllBorrows();
  res.json({ success: true, data: list });
});
