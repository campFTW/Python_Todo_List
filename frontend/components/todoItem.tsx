"use client";

import { useState } from "react";
import type { Priority, Todo } from "@/types/types";

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: number, nextCompleted: boolean) => Promise<void>;
  onUpdate: (
    id: number,
    data: {
      title: string;
      description: string | null;
      priority: Priority;
      due_date: string | null;
    },
  ) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

const priorityStyles: Record<Priority, string> = {
  low: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900",
  medium:
    "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900",
  high: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900",
};

function formatDate(dateStr: string | null): string | null {
  if (!dateStr) return null;
  const d = new Date(dateStr + "T00:00:00");
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function TodoItem({
  todo,
  onToggle,
  onUpdate,
  onDelete,
}: TodoItemProps) {
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState(todo.title);
  const [description, setDescription] = useState(todo.description ?? "");
  const [priority, setPriority] = useState<Priority>(todo.priority);
  const [dueDate, setDueDate] = useState(todo.due_date ?? "");

  const completed = todo.is_completed === 1;

  const handleToggle = async () => {
    setError(null);
    setBusy(true);
    try {
      await onToggle(todo.id, !completed);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update task.");
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Title cannot be empty.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await onUpdate(todo.id, {
        title: trimmed,
        description: description.trim() || null,
        priority,
        due_date: dueDate || null,
      });
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save changes.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setError(null);
    setBusy(true);
    try {
      await onDelete(todo.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete task.");
      setBusy(false);
      setConfirmingDelete(false);
    }
  };

  const handleCancelEdit = () => {
    setTitle(todo.title);
    setDescription(todo.description ?? "");
    setPriority(todo.priority);
    setDueDate(todo.due_date ?? "");
    setError(null);
    setEditing(false);
  };

  const formattedDue = formatDate(todo.due_date);

  return (
    <article
      className={`rounded-2xl border bg-surface p-4 shadow-sm transition-colors ${completed ? "border-border/70 opacity-80" : "border-border"}`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={handleToggle}
          disabled={busy || editing}
          aria-label={
            completed
              ? `Mark "${todo.title}" as active`
              : `Mark "${todo.title}" as completed`
          }
          aria-pressed={completed}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
            completed
              ? "border-accent bg-accent text-white"
              : "border-border bg-background text-transparent hover:border-accent"
          } disabled:cursor-not-allowed disabled:opacity-60`}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </button>

        <div className="min-w-0 flex-1">
          {!editing ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3
                  className={`text-sm font-semibold leading-6 ${completed ? "text-muted line-through decoration-muted/50" : "text-foreground"}`}
                >
                  {todo.title}
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${priorityStyles[todo.priority]}`}
                  >
                    {todo.priority}
                  </span>
                  {completed && (
                    <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                      Done
                    </span>
                  )}
                </div>
              </div>

              {todo.description && (
                <p
                  className={`mt-1 whitespace-pre-wrap text-sm ${completed ? "text-muted/80" : "text-muted"}`}
                >
                  {todo.description}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                  {formattedDue && (
                    <span className="inline-flex items-center gap-1.5">
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="3" y="4" width="18" height="18" rx="2" />
                        <path d="M16 2v4M8 2v4M3 10h18" />
                      </svg>
                      Due {formattedDue}
                    </span>
                  )}
                  <span className="text-muted/70">#{todo.id}</span>
                </div>

                {!confirmingDelete ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(true);
                        setError(null);
                      }}
                      disabled={busy}
                      className="rounded-md px-2.5 py-1.5 text-xs font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground disabled:opacity-60"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingDelete(true)}
                      disabled={busy}
                      className="rounded-md px-2.5 py-1.5 text-xs font-medium text-danger transition-colors hover:bg-danger-soft disabled:opacity-60"
                    >
                      Delete
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-muted">
                      Delete this task?
                    </span>
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={busy}
                      className="rounded-md bg-danger px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-danger/90 disabled:opacity-60"
                    >
                      {busy ? "Deleting..." : "Confirm"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingDelete(false)}
                      disabled={busy}
                      className="rounded-md px-2.5 py-1.5 text-xs font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground disabled:opacity-60"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label
                  htmlFor={`edit-title-${todo.id}`}
                  className="mb-1 block text-xs font-medium text-muted"
                >
                  Title
                </label>
                <input
                  id={`edit-title-${todo.id}`}
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={200}
                  disabled={busy}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-60"
                />
              </div>
              <div>
                <label
                  htmlFor={`edit-desc-${todo.id}`}
                  className="mb-1 block text-xs font-medium text-muted"
                >
                  Description
                </label>
                <textarea
                  id={`edit-desc-${todo.id}`}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  maxLength={1000}
                  disabled={busy}
                  className="w-full resize-y rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-60"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`edit-priority-${todo.id}`}
                    className="mb-1 block text-xs font-medium text-muted"
                  >
                    Priority
                  </label>
                  <select
                    id={`edit-priority-${todo.id}`}
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    disabled={busy}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-60"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor={`edit-due-${todo.id}`}
                    className="mb-1 block text-xs font-medium text-muted"
                  >
                    Due date
                  </label>
                  <input
                    id={`edit-due-${todo.id}`}
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    disabled={busy}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-60"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
                >
                  {busy ? "Saving..." : "Save changes"}
                </button>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={busy}
                  className="rounded-lg px-3.5 py-2 text-xs font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground disabled:opacity-60"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {error && (
        <p className="mt-3 text-sm text-danger" role="alert">
          {error}
        </p>
      )}
    </article>
  );
}
