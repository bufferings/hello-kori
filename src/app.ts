import { createKori } from "@korix/kori";
import { enableStdRequestAndResponseValidation } from "@korix/std-schema-adapter";
import { stdSchemaOpenApiPlugin } from "@korix/std-schema-openapi-plugin";
import { swaggerUiPlugin } from "@korix/openapi-swagger-ui-plugin";
import { createDatabase } from "./db/connection.js";
import { registerTodoRoutes } from "./routes/todos.js";

export function createApp(databaseUrl: string) {
  const app = createKori({
    ...enableStdRequestAndResponseValidation(),
  })
    .applyPlugin(
      stdSchemaOpenApiPlugin({
        info: {
          title: "Kori TODO API",
          version: "1.0.0",
          description: "A simple TODO API built with Kori framework",
        },
        documentPath: "/openapi.json",
      }),
    )
    .applyPlugin(
      swaggerUiPlugin({
        path: "/docs",
        title: "Kori TODO API Documentation",
      }),
    )
    .onStart((ctx) => {
      const db = createDatabase(databaseUrl);
      ctx.defer(async () => {
        await db.destroy();
      });
      return ctx.withEnv({ db });
    })
    .onRequest((ctx) => {
      const start = Date.now();
      ctx.defer((ctx) => {
        const duration = Date.now() - start;
        ctx.log().info("Access", {
          method: ctx.req.method(),
          path: ctx.req.url().pathname,
          status: ctx.res.getStatus(),
          duration: `${duration}ms`,
        });
      });
      return ctx;
    });

  registerTodoRoutes(app);

  return app;
}

export type App = ReturnType<typeof createApp>;
