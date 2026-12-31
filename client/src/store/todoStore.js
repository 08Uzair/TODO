import { create } from 'zustand';
import { todoApi } from '../api/todos.js';

function messageFrom(error) {
  return error instanceof Error ? error.message : 'Something went wrong.';
}

export const useTodoStore = create((set, get) => ({
  todos: [],
  isLoading: false,
  isCreating: false,
  pendingIds: [],
  error: null,

  loadTodos: async () => {
    if (get().isLoading) return;

    set({ isLoading: true, error: null });
    try {
      const todos = await todoApi.list();
      set({ todos, isLoading: false });
    } catch (error) {
      set({ error: messageFrom(error), isLoading: false });
    }
  },

  createTodo: async (title) => {
    set({ isCreating: true, error: null });
    try {
      const todo = await todoApi.create(title);
      set((state) => ({ todos: [todo, ...state.todos], isCreating: false }));
      return true;
    } catch (error) {
      set({ error: messageFrom(error), isCreating: false });
      return false;
    }
  },

  updateTodo: async (id, changes) => {
    set((state) => ({
      pendingIds: [...new Set([...state.pendingIds, id])],
      error: null,
    }));
    try {
      const updatedTodo = await todoApi.update(id, changes);
      set((state) => ({
        todos: state.todos.map((todo) => (todo.id === id ? updatedTodo : todo)),
      }));
      return true;
    } catch (error) {
      set({ error: messageFrom(error) });
      return false;
    } finally {
      set((state) => ({ pendingIds: state.pendingIds.filter((itemId) => itemId !== id) }));
    }
  },

  deleteTodo: async (id) => {
    set((state) => ({
      pendingIds: [...new Set([...state.pendingIds, id])],
      error: null,
    }));
    try {
      await todoApi.remove(id);
      set((state) => ({ todos: state.todos.filter((todo) => todo.id !== id) }));
      return true;
    } catch (error) {
      set({ error: messageFrom(error) });
      return false;
    } finally {
      set((state) => ({ pendingIds: state.pendingIds.filter((itemId) => itemId !== id) }));
    }
  },

  clearError: () => set({ error: null }),
}));
