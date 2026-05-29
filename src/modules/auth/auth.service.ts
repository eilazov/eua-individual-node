import bcrypt from "bcrypt";
import { AppError } from "../../utils/AppError.js";
import { signAccessToken } from "../../utils/jwt.js";
import { UserModel } from "./auth.model.js";
import { findUserByEmail } from "../users/user.service.js";

const SALT_ROUNDS = 10;

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}) {
  const email = input.email.toLowerCase().trim();
  const existing = await findUserByEmail(email);
  if (existing) {
    throw new AppError("Email already registered", 409);
  }

  const hashed = await bcrypt.hash(input.password, SALT_ROUNDS);

  const user = await UserModel.create({
    name: input.name.trim(),
    email,
    password: hashed,
    role: "user",
  });

  const token = signAccessToken(user._id.toString(), user.role);

  return {
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    },
    token,
  };
}

export async function loginUser(input: { email: string; password: string }) {
  const email = input.email.toLowerCase().trim();
  const user = await findUserByEmail(email);
  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const match = await bcrypt.compare(input.password, user.password);
  if (!match) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = signAccessToken(user._id.toString(), user.role);

  return {
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    },
    token,
  };
}
