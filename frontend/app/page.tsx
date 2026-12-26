"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Header from "@/components/header";
import TodoFilters from "@/components/TodoFilters";
import TodoForm from "@/components/todoForm";
import TodoList from "@/components/todoList";
import type { FilterStatus, Todo, TodoCreateInput, TodoUpdateInput } from "@/types/types";
import { createTask, deleteTask, getTasks, toggleTaskCompletion, updateTask } from "@/services/todoApi";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadTodos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getTasks();
      setTodos(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load tasks.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getTasks();
        if (!cancelled) {
          setTodos(data);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : "Failed to load tasks.";
          setError(message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Auto-clear transient notices
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(t);
  }, [notice]);

  const handleCreate = async (input: TodoCreateInput) => {
    setError(null);
    await createTask(input);
    await loadTodos();
    setNotice("Task added.");
  };

  const handleToggle = async (id: number, nextCompleted: boolean) => {
    setError(null);
    const res = await toggleTaskCompletion(id, nextCompleted);
    setTodos((prev) => prev.map((t) => (t.id === id ? res.task : t)));
  };

  const handleUpdate = async (id: number, updates: TodoUpdateInput) => {
    setError(null);
    const res = await updateTask(id, updates);
    setTodos((prev) => prev.map((t) => (t.id === id ? res.task : t)));
    setNotice("Task updated.");
  };

  const handleDelete = async (id: number) => {
    setError(null);
    await deleteTask(id);
    setTodos((prev) => prev.filter((t) => t.id !== id));
    setNotice("Task deleted.");
  };

  const counts = useMemo(() => {
    const completed = todos.filter((t) => t.is_completed === 1).length;
    return {
      all: todos.length,
      active: todos.length - completed,
      completed,
    };
  }, [todos]);

  const filteredTodos = useMemo(() => {
    switch (filter) {
      case "active":
        return todos.filter((t) => t.is_completed === 0);
      case "completed":
        return todos.filter((t) => t.is_completed === 1);
      default:
        return todos;
    }
  }, [todos, filter]);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
        <TodoForm onCreate={handleCreate} busy={loading && todos.length === 0} />

        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Your tasks</h2>
            <p className="text-sm text-muted">
              {counts.active} active · {counts.completed} completed · {counts.all} total
            </p>
          </div>
          <TodoFilters filter={filter} onChange={setFilter} counts={counts} />
        </section>

        {notice && (
          <div
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
            role="status"
            aria-live="polite"
          >
            {notice}
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200" role="alert">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p>
                <span className="font-semibold">Something went wrong:</span> {error}
              </p>
              <button
                type="button"
                onClick={() => void loadTodos()}
                className="inline-flex items-center justify-center rounded-md border border-red-200 bg-white/60 px-3 py-1.5 text-xs font-semibold text-red-800 transition-colors hover:bg-white dark:border-red-800 dark:bg-transparent dark:text-red-200 dark:hover:bg-red-950/60"
              >
                Retry
              </button>
            </div>
            <p className="mt-2 text-xs text-red-700/80 dark:text-red-200/70">
              Make sure the Flask backend is running and reachable (default: http://127.0.0.1:5000). The frontend calls the API via the Next.js <code className="font-mono">/api</code> proxy.
            </p>
          </div>
        )}

        <TodoList
          todos={filteredTodos}
          loading={loading}
          onToggle={handleToggle}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />

        <footer className="pt-4 pb-2 text-center text-xs text-muted">
          <p>Data is stored by the Flask backend (SQLite). Your filter and theme are kept in this browser.</p>
        </footer>
      </main>
    </div>
  );
}

