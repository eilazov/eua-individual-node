import "dotenv/config";
import mongoose from "mongoose";
import { BookModel } from "../src/modules/books/book.model.js";

const SEED_BOOKS = [
  { title: "The Pragmatic Programmer", author: "David Thomas, Andrew Hunt", isbn: "978-0135957059", totalCopies: 3 },
  { title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", isbn: "978-1449373320", totalCopies: 2 },
  { title: "Clean Code", author: "Robert C. Martin", isbn: "978-0132350884", totalCopies: 4 },
  { title: "Structure and Interpretation of Computer Programs", author: "Abelson, Sussman", isbn: "978-0262510875", totalCopies: 1 },
  { title: "Database Internals", author: "Alex Petrov", isbn: "978-1492040347", totalCopies: 2 },
] as const;

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("Missing MONGODB_URI. Set it in .env or the environment.");
    process.exit(1);
  }

  await mongoose.connect(uri);

  let inserted = 0;
  let skipped = 0;

  for (const book of SEED_BOOKS) {
    const exists = await BookModel.exists({ isbn: book.isbn });
    if (exists) {
      skipped += 1;
      continue;
    }
    await BookModel.create({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      totalCopies: book.totalCopies,
      availableCopies: book.totalCopies,
    });
    inserted += 1;
  }

  console.log(`Seed books done: ${inserted} inserted, ${skipped} skipped (ISBN already present).`);
  await mongoose.disconnect();
}

void main().catch((err) => {
  console.error(err);
  process.exit(1);
});
