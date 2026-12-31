import { useEffect, useMemo, useState } from 'react';
import { useTodoStore } from './store/todoStore.js';

const filters = [
  { value: 'all', label: 'All tasks' },
  { value: 'active', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
];

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m5 12.5 4.3 4.3L19 7" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m4 16.5-.8 4.3 4.3-.8L19.8 7.7a2.1 2.1 0 0 0-3-3L4 16.5Z" />
      <path d="m15.5 6 3 3" />
    </svg>
  );
}

function TodoRow({ todo, pending, onToggle, onDelete, onEdit }) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(todo.title);

  useEffect(() => setTitle(todo.title), [todo.title]);

  const saveEdit = async () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle || trimmedTitle === todo.title) {
      setTitle(todo.title);
      setIsEditing(false);
      return;
    }
    if (await onEdit(trimmedTitle)) setIsEditing(false);
  };

  return (
    <li className={`todo-row${todo.completed ? ' is-complete' : ''}${pending ? ' is-pending' : ''}`}>
      <button
        className="todo-check"
        type="button"
        aria-label={todo.completed ? `Mark ${todo.title} active` : `Complete ${todo.title}`}
        aria-pressed={todo.completed}
        disabled={pending || isEditing}
        onClick={onToggle}
      >
        {todo.completed && <CheckIcon />}
      </button>

      {isEditing ? (
        <form
          className="edit-form"
          onSubmit={(event) => {
            event.preventDefault();
            void saveEdit();
          }}
        >
          <input
            autoFocus
            aria-label="Edit task"
            maxLength={120}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setTitle(todo.title);
                setIsEditing(false);
              }
            }}
          />
          <button className="save-edit" type="submit" disabled={!title.trim() || pending}>
            Save
          </button>
        </form>
      ) : (
        <span className="todo-title">{todo.title}</span>
      )}

      {!isEditing && (
        <div className="todo-actions">
          <button
            className="icon-button"
            type="button"
            aria-label={`Edit ${todo.title}`}
            disabled={pending}
            onClick={() => setIsEditing(true)}
          >
            <PencilIcon />
          </button>
          <button
            className="icon-button delete-button"
            type="button"
            aria-label={`Delete ${todo.title}`}
            disabled={pending}
            onClick={onDelete}
          >
            <TrashIcon />
          </button>
        </div>
      )}
    </li>
  );
}

function App() {
  const {
    todos,
    isLoading,
    isCreating,
    pendingIds,
    error,
    loadTodos,
    createTodo,
    updateTodo,
    deleteTodo,
    clearError,
  } = useTodoStore();
  const [filter, setFilter] = useState('all');
  const [newTitle, setNewTitle] = useState('');

  useEffect(() => {
    void loadTodos();
  }, [loadTodos]);

  const counts = useMemo(
    () => ({
      active: todos.filter((todo) => !todo.completed).length,
      completed: todos.filter((todo) => todo.completed).length,
    }),
    [todos],
  );

  const visibleTodos = useMemo(
    () =>
      todos.filter((todo) => {
        if (filter === 'active') return !todo.completed;
        if (filter === 'completed') return todo.completed;
        return true;
      }),
    [filter, todos],
  );

  const progress = todos.length === 0 ? 0 : Math.round((counts.completed / todos.length) * 100);

  const handleCreate = async (event) => {
    event.preventDefault();
    const title = newTitle.trim();
    if (!title || isCreating) return;

    if (await createTodo(title)) setNewTitle('');
  };

  const emptyTitle =
    filter === 'active'
      ? 'Nothing left on your list'
      : filter === 'completed'
        ? 'No completed tasks yet'
        : 'Your list is clear';

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Little Todos home">
          <span className="brand-mark"><CheckIcon /></span>
          <span>little<span className="brand-light">todos</span></span>
        </a>
        <span className="topbar-note">A little more clarity, every day.</span>
      </header>

      <main>
        <section className="welcome" aria-labelledby="welcome-title">
          <div className="welcome-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> YOUR SPACE, YOUR PACE</p>
            <h1 id="welcome-title">Make room for<br /><em>what matters.</em></h1>
            <p className="welcome-subtitle">One thing at a time. You’ve got this.</p>
          </div>
          <div className="welcome-art" aria-hidden="true">
            <div className="art-sun" />
            <div className="art-card art-card-back"><span /><span /><span /></div>
            <div className="art-card art-card-front">
              <span className="art-check"><CheckIcon /></span>
              <span className="art-line long" />
              <span className="art-line short" />
              <span className="art-sparkle">✳</span>
            </div>
          </div>
        </section>

        <section className="todo-panel" aria-labelledby="tasks-heading">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">A FRESH START</p>
              <h2 id="tasks-heading">Today’s tasks</h2>
            </div>
            <div className="progress-summary" aria-label={`${progress}% of tasks completed`}>
              <div className="progress-copy">
                <span>{progress}%</span>
                <span>complete</span>
              </div>
              <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
            </div>
          </div>

          <div className="stats-row">
            <div className="stat-card stat-active">
              <span className="stat-icon">○</span>
              <div><strong>{counts.active}</strong><span>to focus on</span></div>
            </div>
            <div className="stat-card stat-complete">
              <span className="stat-icon"><CheckIcon /></span>
              <div><strong>{counts.completed}</strong><span>already done</span></div>
            </div>
          </div>

          <form className="add-form" onSubmit={(event) => void handleCreate(event)}>
            <span className="add-symbol" aria-hidden="true">+</span>
            <input
              aria-label="New task"
              placeholder="Add something to your list..."
              maxLength={120}
              value={newTitle}
              onChange={(event) => setNewTitle(event.target.value)}
              disabled={isCreating}
            />
            <button type="submit" disabled={!newTitle.trim() || isCreating}>
              {isCreating ? 'Adding…' : 'Add task'}
            </button>
          </form>

          {error && (
            <div className="error-banner" role="alert">
              <span>{error}</span>
              <button type="button" aria-label="Dismiss error" onClick={clearError}>×</button>
            </div>
          )}

          <div className="list-toolbar">
            <div className="filter-tabs" role="tablist" aria-label="Filter tasks">
              {filters.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  role="tab"
                  aria-selected={filter === item.value}
                  className={filter === item.value ? 'filter-tab selected' : 'filter-tab'}
                  onClick={() => setFilter(item.value)}
                >
                  {item.label}
                  {item.value === 'all' && <span className="filter-count">{todos.length}</span>}
                </button>
              ))}
            </div>
            <span className="list-caption">{counts.active} {counts.active === 1 ? 'task' : 'tasks'} to go</span>
          </div>

          {isLoading ? (
            <div className="list-state" role="status">
              <span className="loading-spinner" />
              <span>Getting your list ready…</span>
            </div>
          ) : visibleTodos.length > 0 ? (
            <ul className="todo-list">
              {visibleTodos.map((todo) => (
                <TodoRow
                  key={todo.id}
                  todo={todo}
                  pending={pendingIds.includes(todo.id)}
                  onToggle={() => void updateTodo(todo.id, { completed: !todo.completed })}
                  onDelete={() => void deleteTodo(todo.id)}
                  onEdit={(title) => updateTodo(todo.id, { title })}
                />
              ))}
            </ul>
          ) : (
            <div className="list-state empty-state">
              <span className="empty-icon"><CheckIcon /></span>
              <strong>{emptyTitle}</strong>
              <span>{filter === 'completed' ? 'When you finish a task, it’ll show up here.' : 'Add a task above and take it one step at a time.'}</span>
            </div>
          )}

          <footer className="panel-footer">
            <span><span className="footer-sparkle">✳</span> Progress is progress, no matter the pace.</span>
            <span>{todos.length} {todos.length === 1 ? 'task' : 'tasks'} total</span>
          </footer>
        </section>
      </main>

      <footer className="page-footer">Made for a little more breathing room <span>✳</span></footer>
    </div>
  );
}

export default App;
