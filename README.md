# Kori TODO API

A simple TODO API built to explore the Kori framework.

## Features

- GET /todos - List all TODOs
- POST /todos - Create a new TODO (with validation)
- PATCH /todos/:id/done - Mark TODO as complete
- Swagger UI (/docs)
- OpenAPI spec (/openapi.json)

## Setup

### 1. Install dependencies

```bash
pnpm install
```

### 2. Start PostgreSQL

```bash
docker compose up -d
```

Schema is automatically created via `docker/init.sql`.

### 3. Start the server

```bash
pnpm dev
```

The server runs at http://localhost:3000

## API Documentation

Available via Swagger UI:
http://localhost:3000/docs

## Usage Examples

### Create a TODO

```bash
curl -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"text":"My first TODO"}'
```

### List all TODOs

```bash
curl http://localhost:3000/todos
```

### Mark a TODO as complete

```bash
curl -X PATCH http://localhost:3000/todos/1/done
```

## What I Explored

1. Routing - Kori's method chaining style
2. Context / env - Injecting db via onStart hook
3. Validation - Zod + enableStdRequestAndResponseValidation()
4. OpenAPI - stdSchemaOpenApiPlugin + swaggerUiPlugin
5. DB connection - Kysely + pg Pool in env
6. Error handling - 400/404/500 behavior
7. Access logging - onRequest hook with defer

## Tech Stack

- [Kori](https://github.com/bufferings/kori) - Web framework
- [Kysely](https://kysely.dev/) - SQL Query Builder
- [Zod](https://zod.dev/) - Validation
- PostgreSQL (Docker)
