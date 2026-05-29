import jwt, { type SignOptions } from "jsonwebtoken";
import type { UserRole } from "../types/roles.js";
import { getEnv } from "../config/env.js";

export function signAccessToken(userId: string, role: UserRole): string {
  const { JWT_SECRET, JWT_EXPIRES_IN } = getEnv();
  const options: SignOptions = {
    subject: userId,
    expiresIn: JWT_EXPIRES_IN as SignOptions["expiresIn"],
  };
  return jwt.sign({ role }, JWT_SECRET, options);
}
