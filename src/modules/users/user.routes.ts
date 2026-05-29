import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { getMe } from "./user.controller.js";

const router = Router();

router.get("/me", authenticate, getMe);

export default router;
