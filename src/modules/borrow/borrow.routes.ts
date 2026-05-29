import { Router } from "express";
import {
  authenticate,
  requireAdmin,
  requireUserRole,
} from "../../middlewares/auth.middleware.js";
import { allBorrows, borrow, myBorrows, returnBorrowed } from "./borrow.controller.js";

const router = Router();

router.get("/my", authenticate, requireUserRole, myBorrows);
router.get("/all", authenticate, requireAdmin, allBorrows);
router.post("/:bookId", authenticate, requireUserRole, borrow);

export default router;

export function returnRoutes() {
  const r = Router();
  r.post("/return/:borrowId", authenticate, requireUserRole, returnBorrowed);
  return r;
}
