import "dotenv/config";
import app from "./app.js";
import { connectDb } from "./config/db.js";
import { getEnv } from "./config/env.js";

async function main() {
  const env = getEnv();
  await connectDb(env.MONGODB_URI);

  app.listen(env.PORT, () => {
    console.log(`Library API listening on port ${env.PORT}`);
  });
}

void main().catch((err) => {
  console.error("Failed to start server", err);
  process.exit(1);
});
