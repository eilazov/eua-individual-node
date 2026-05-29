import { UserModel } from "./user.model.js";

export async function findUserByEmail(email: string) {
  return UserModel.findOne({ email: email.toLowerCase() }).select("+password");
}

export async function findUserById(id: string) {
  return UserModel.findById(id);
}
