"use client";

import type { Todo } from "@/types/types";
import TodoItem from "@/components/todoItem";

interface TodoListProps {
  todos: Todo[];
  loading: boolean;
  onToggle: (id: number, nextCompleted: boolean) => Promise<void>;
  onUpdate: (id: number, data: { title: string; description: string | null; priority: Todo["priority"]; due_date: string | null }) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

function Skeleton() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="mt-1 h-5 w-5 rounded bg-surface-muted animate-pulse" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-2/3 rounded bg-surface-muted animate-pulse" />
          <div className="h-3 w-1/2 rounded bg-surface-muted animate-pulse" />
        </div>
        <div className="h-6 w-16 rounded-full bg-surface-muted animate-pulse" />
      </div>
    </div>
  );
}

export default function TodoList({ todos, loading, onToggle, onUpdate, onDelete }: TodoListProps) {
  if (loading) {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Loading tasks">
        <Skeleton />
        <Skeleton />
        <Skeleton />
      </div>
    );
  }

  if (todos.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface px-6 py-14 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-accent">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-1" />
            <path d="M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2" />
            <path d="M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2" />
            <path d="M9 14l2 2 4-4" />
          </svg>
        </div>
        <h3 className="text-base font-semibold text-foreground">No tasks here</h3>
        <p className="mt-1 text-sm text-muted">Add a new task above to get started, or try a different filter.</p>
      </div>
    );
  }

  return (
    <ul className="space-y-3" aria-label="Todo list">
      {todos.map((todo) => (
        <li key={todo.id} className="animate-fade-in">
          <TodoItem todo={todo} onToggle={onToggle} onUpdate={onUpdate} onDelete={onDelete} />
        </li>
      ))}
    </ul>
  );
}
