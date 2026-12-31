const todosUrl = '/api/todos';

async function request(url, init) {
  let response;

  try {
    response = await fetch(url, init);
  } catch {
    throw new Error('Could not reach the todo server. Check that it is running.');
  }

  if (response.status === 204) return undefined;

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      payload && typeof payload === 'object' && typeof payload.error === 'string'
        ? payload.error
        : 'The request could not be completed.';
    throw new Error(message);
  }

  return payload;
}

export const todoApi = {
  list: () => request(todosUrl),

  create: (title) =>
    request(todosUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    }),

  update: (id, changes) =>
    request(`${todosUrl}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(changes),
    }),

  remove: (id) => request(`${todosUrl}/${id}`, { method: 'DELETE' }),
};
