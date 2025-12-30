import { startNodejsServer } from "@korix/nodejs-server";
import { createApp } from "./app.js";

const DATABASE_URL =
  process.env.DATABASE_URL ?? "postgresql://koriuser:koripass@localhost:5433/koridb";

const app = createApp(DATABASE_URL);

await startNodejsServer(app, { port: 3000 });
