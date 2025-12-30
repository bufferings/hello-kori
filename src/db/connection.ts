import { Kysely, PostgresDialect } from "kysely";
import { Pool } from "pg";
import { Database } from "./types.js";

export function createDatabase(connectionString: string): Kysely<Database> {
  const pool = new Pool({
    connectionString,
  });

  return new Kysely<Database>({
    dialect: new PostgresDialect({
      pool,
    }),
  });
}
