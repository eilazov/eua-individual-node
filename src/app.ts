import cors from "cors";
import express from "express";
import authRoutes from "./modules/auth/auth.routes.js";
import bookRoutes from "./modules/books/book.routes.js";
import borrowRouter, { returnRoutes } from "./modules/borrow/borrow.routes.js";
import userRoutes from "./modules/users/user.routes.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ success: true, message: "ok" });
});

app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/books", bookRoutes);
app.use("/borrow", borrowRouter);
app.use(returnRoutes());

app.use(errorMiddleware);

export default app;
