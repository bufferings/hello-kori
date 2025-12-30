import { describe, test, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { createApp } from "../app.js";
import { createDatabase } from "../db/connection.js";

interface Todo {
  id: number;
  text: string;
  done: boolean;
  created_at: string;
}

const TEST_DATABASE_URL = "postgresql://koriuser:koripass@localhost:5434/koridb_test";

describe("TODO API", () => {
  const app = createApp(TEST_DATABASE_URL);
  const db = createDatabase(TEST_DATABASE_URL);
  let fetchHandler: (request: Request) => Promise<Response>;
  let onClose: () => Promise<void>;

  beforeAll(async () => {
    const handler = await app.generate().onStart();
    fetchHandler = handler.fetchHandler;
    onClose = handler.onClose;
  });

  afterAll(async () => {
    await onClose();
    await db.destroy();
  });

  beforeEach(async () => {
    await db.deleteFrom("todos").execute();
  });

  test("GET /todos returns empty list", async () => {
    const response = await fetchHandler(new Request("http://localhost/todos"));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
  });

  test("POST /todos creates a new todo", async () => {
    const response = await fetchHandler(
      new Request("http://localhost/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: "Test TODO" }),
      }),
    );

    expect(response.status).toBe(201);
    const todo = (await response.json()) as Todo;
    expect(todo).toMatchObject({
      text: "Test TODO",
      done: false,
    });
    expect(todo.id).toBeDefined();
  });

  test("POST /todos returns 400 for empty text", async () => {
    const response = await fetchHandler(
      new Request("http://localhost/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: "" }),
      }),
    );

    expect(response.status).toBe(400);
  });

  test("PATCH /todos/:id/done marks todo as done", async () => {
    const createResponse = await fetchHandler(
      new Request("http://localhost/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: "Task to complete" }),
      }),
    );
    const created = (await createResponse.json()) as Todo;

    const response = await fetchHandler(
      new Request(`http://localhost/todos/${created.id}/done`, {
        method: "PATCH",
      }),
    );

    expect(response.status).toBe(200);
    const todo = (await response.json()) as Todo;
    expect(todo.done).toBe(true);
  });

  test("PATCH /todos/:id/done returns 404 for non-existent todo", async () => {
    const response = await fetchHandler(
      new Request("http://localhost/todos/99999/done", {
        method: "PATCH",
      }),
    );

    expect(response.status).toBe(404);
  });
});
