import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import type { UserRole } from "../types/roles.js";
import { getEnv } from "../config/env.js";

interface JwtPayload {
  sub: string;
  role: UserRole;
}

export const authenticate = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new AppError("Missing or invalid Authorization header", 401);
    }

    const token = header.slice("Bearer ".length).trim();
    if (!token) {
      throw new AppError("Missing token", 401);
    }

    const { JWT_SECRET } = getEnv();
    let decoded: JwtPayload;
    try {
      decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    } catch {
      throw new AppError("Invalid or expired token", 401);
    }

    if (decoded.role !== "user" && decoded.role !== "admin") {
      throw new AppError("Invalid token payload", 401);
    }

    req.user = { id: decoded.sub, role: decoded.role };
    next();
  }
);

export function requireRole(...roles: UserRole[]) {
  return asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }
    if (!roles.includes(req.user.role)) {
      throw new AppError("Forbidden", 403);
    }
    next();
  });
}

/** Borrow/return flows: only regular users (admins manage inventory, not self-borrow in this API). */
export const requireUserRole = requireRole("user");

export const requireAdmin = requireRole("admin");
