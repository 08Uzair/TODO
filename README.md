# Little Todos

A simple todo app split into two JavaScript projects: a React + Zustand client and an Express REST API backed by PostgreSQL 16.

## Run with Docker Compose

From the TODO folder, build and start the client, API, and database:

```sh
docker compose up --build --wait
```

Open <http://localhost:5173>. The client is served by Nginx and proxies `/api` requests to the Express server. The API is also available at <http://localhost:3001>.

Todos persist in the `todo-postgres-data` volume. Stop the stack with `docker compose down`. To remove the database and all saved todos, run `docker compose down -v`.

## Run for development

Copy `.env.example` to `.env`, then install each project's dependencies:

```sh
npm install --prefix server
npm install --prefix client
docker compose up -d --wait db
```

Run these commands in separate terminals:

```sh
npm run dev --prefix server
npm run dev --prefix client
```

The Vite dev server runs at <http://localhost:5173> and proxies API calls to port 3001. To build the client, run `npm run build --prefix client`.

The database schema is applied automatically when the PostgreSQL volume is first created.

## API

The API contract is in [`openapi.yaml`](./openapi.yaml).

| Method | Path | Behavior |
| --- | --- | --- |
| `GET` | `/api/todos` | List todos, newest first |
| `POST` | `/api/todos` | Create a todo with `{ "title": "..." }` |
| `PATCH` | `/api/todos/:id` | Update `title`, `completed`, or both |
| `DELETE` | `/api/todos/:id` | Delete a todo |

Titles are trimmed and must contain 1–120 characters. Invalid input returns `400`; an unknown todo id returns `404`; a successful delete returns `204`.

## Project layout

- `client/` — React UI, Zustand store, API client, Vite configuration, and client Dockerfile.
- `server/` — Express routes, PostgreSQL connection/schema, and server Dockerfile.
- `compose.yaml` — PostgreSQL, server, and client services.
