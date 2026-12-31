import express from 'express';

const TODO_COLUMNS =
  'id, title, completed, created_at AS "createdAt", updated_at AS "updatedAt"';
const TITLE_LIMIT = 120;
const MAX_ID = 2_147_483_647;

function parseId(value) {
  if (!/^\d+$/.test(value)) return null;

  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id <= MAX_ID ? id : null;
}

function isObjectBody(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readTitle(value) {
  if (typeof value !== 'string') return null;

  const title = value.trim();
  return title.length > 0 && title.length <= TITLE_LIMIT ? title : null;
}

export function createApp(database) {
  const app = express();

  app.use(express.json());

  app.get('/api/todos', async (_request, response, next) => {
    try {
      const result = await database.query(
        `SELECT ${TODO_COLUMNS} FROM todos ORDER BY created_at DESC, id DESC`,
      );
      response.json(result.rows);
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/todos', async (request, response, next) => {
    try {
      const body = request.body;
      const title = isObjectBody(body) ? readTitle(body.title) : null;

      if (!title) {
        response.status(400).json({
          error: `Title must be a non-empty string of at most ${TITLE_LIMIT} characters.`,
        });
        return;
      }

      const result = await database.query(
        `INSERT INTO todos (title) VALUES ($1) RETURNING ${TODO_COLUMNS}`,
        [title],
      );
      response.status(201).json(result.rows[0]);
    } catch (error) {
      next(error);
    }
  });

  app.patch('/api/todos/:id', async (request, response, next) => {
    try {
      const id = parseId(request.params.id);
      if (id === null) {
        response.status(400).json({ error: 'Todo id must be a positive integer.' });
        return;
      }

      const body = request.body;
      if (!isObjectBody(body)) {
        response.status(400).json({ error: 'Request body must be an object.' });
        return;
      }

      const hasTitle = Object.hasOwn(body, 'title');
      const hasCompleted = Object.hasOwn(body, 'completed');
      if (!hasTitle && !hasCompleted) {
        response.status(400).json({
          error: 'Provide a title or completed value to update.',
        });
        return;
      }

      const updates = [];
      const values = [];

      if (hasTitle) {
        const title = readTitle(body.title);
        if (!title) {
          response.status(400).json({
            error: `Title must be a non-empty string of at most ${TITLE_LIMIT} characters.`,
          });
          return;
        }
        values.push(title);
        updates.push(`title = $${values.length}`);
      }

      if (hasCompleted) {
        if (typeof body.completed !== 'boolean') {
          response.status(400).json({ error: 'Completed must be a boolean.' });
          return;
        }
        values.push(body.completed);
        updates.push(`completed = $${values.length}`);
      }

      updates.push('updated_at = NOW()');
      values.push(id);

      const result = await database.query(
        `UPDATE todos SET ${updates.join(', ')} WHERE id = $${values.length} RETURNING ${TODO_COLUMNS}`,
        values,
      );

      if (result.rowCount === 0) {
        response.status(404).json({ error: 'Todo not found.' });
        return;
      }

      response.json(result.rows[0]);
    } catch (error) {
      next(error);
    }
  });

  app.delete('/api/todos/:id', async (request, response, next) => {
    try {
      const id = parseId(request.params.id);
      if (id === null) {
        response.status(400).json({ error: 'Todo id must be a positive integer.' });
        return;
      }

      const result = await database.query(
        'DELETE FROM todos WHERE id = $1 RETURNING id',
        [id],
      );

      if (result.rowCount === 0) {
        response.status(404).json({ error: 'Todo not found.' });
        return;
      }

      response.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  app.use((error, _request, response, _next) => {
    if (error instanceof SyntaxError && 'status' in error && error.status === 400) {
      response.status(400).json({ error: 'Request body contains invalid JSON.' });
      return;
    }

    console.error('API request failed:', error);
    response.status(500).json({ error: 'Something went wrong. Please try again.' });
  });

  return app;
}
