import { z } from "zod";
import { stdRequestSchema, stdResponseSchema } from "@korix/std-schema-adapter";
import { openApiMeta } from "@korix/std-schema-openapi-plugin";
import type { App } from "../app.js";

const todoSchema = z.object({
  id: z.number(),
  text: z.string(),
  done: z.boolean(),
  created_at: z.coerce.string(),
});

const errorSchema = z.object({
  error: z.string(),
});

export function registerTodoRoutes(app: App) {
  app.get("/todos", {
    pluginMeta: openApiMeta({
      summary: "List all TODOs",
      tags: ["todos"],
    }),
    responseSchema: stdResponseSchema({
      200: z.array(todoSchema),
    }),
    handler: async (ctx) => {
      const todos = await ctx.env.db.selectFrom("todos").selectAll().execute();
      ctx.log().info("Listed todos", { count: todos.length });
      return ctx.res.json(todos);
    },
  });

  app.post("/todos", {
    pluginMeta: openApiMeta({
      summary: "Create a new TODO",
      tags: ["todos"],
    }),
    requestSchema: stdRequestSchema({
      body: z.object({
        text: z.string().min(1, "Text field is required and cannot be empty"),
      }),
    }),
    responseSchema: stdResponseSchema({
      201: todoSchema,
      400: errorSchema,
    }),
    handler: async (ctx) => {
      const { text } = ctx.req.validatedBody();

      const result = await ctx.env.db
        .insertInto("todos")
        .values({ text, done: false })
        .returning(["id", "text", "done", "created_at"])
        .executeTakeFirstOrThrow();

      ctx.log().info("Created todo", { id: result.id, text: result.text });
      return ctx.res.status(201).json(result);
    },
  });

  app.patch("/todos/:id/done", {
    pluginMeta: openApiMeta({
      summary: "Mark a TODO as done",
      tags: ["todos"],
    }),
    responseSchema: stdResponseSchema({
      200: todoSchema,
      404: errorSchema,
    }),
    handler: async (ctx) => {
      const { id } = ctx.req.params();

      const result = await ctx.env.db
        .updateTable("todos")
        .set({ done: true })
        .where("id", "=", parseInt(id))
        .returning(["id", "text", "done", "created_at"])
        .executeTakeFirst();

      if (!result) {
        ctx.log().warn("Todo not found", { id });
        return ctx.res.status(404).json({ error: "Todo not found" });
      }

      ctx.log().info("Marked todo as done", { id: result.id });
      return ctx.res.json(result);
    },
  });
}
