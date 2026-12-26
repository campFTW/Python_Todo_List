"use client";

import { useState } from "react";
import type { Priority, TodoCreateInput } from "@/types/types";

interface TodoFormProps {
  onCreate: (input: TodoCreateInput) => Promise<void>;
  busy?: boolean;
}

export default function TodoForm({ onCreate, busy = false }: TodoFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Please enter a task title.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onCreate({
        title: trimmed,
        description: description.trim() || null,
        priority,
        due_date: dueDate || null,
      });
      setTitle("");
      setDescription("");
      setPriority("medium");
      setDueDate("");
      setShowDetails(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the task.");
    } finally {
      setSubmitting(false);
    }
  };

  const disabled = busy || submitting;

  return (
    <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-foreground">Add a task</h2>
        <button
          type="button"
          onClick={() => setShowDetails((v) => !v)}
          className="text-sm font-medium text-accent hover:text-accent-hover"
          aria-expanded={showDetails}
          aria-controls="todo-details"
        >
          {showDetails ? "Hide details" : "More options"}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="todo-title" className="mb-1.5 block text-sm font-medium text-foreground">
            Title <span className="text-danger">*</span>
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="todo-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What do you need to do?"
              maxLength={200}
              disabled={disabled}
              className="w-full flex-1 rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/70 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-60"
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={disabled}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Adding..." : "+ Add task"}
            </button>
          </div>
        </div>

        {showDetails && (
          <div id="todo-details" className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="todo-description" className="mb-1.5 block text-sm font-medium text-foreground">
                Description <span className="font-normal text-muted">(optional)</span>
              </label>
              <textarea
                id="todo-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a few details..."
                rows={3}
                maxLength={1000}
                disabled={disabled}
                className="w-full resize-y rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/70 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-60"
              />
            </div>
            <div>
              <label htmlFor="todo-priority" className="mb-1.5 block text-sm font-medium text-foreground">
                Priority
              </label>
              <select
                id="todo-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                disabled={disabled}
                className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-60"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label htmlFor="todo-due-date" className="mb-1.5 block text-sm font-medium text-foreground">
                Due date <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id="todo-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                disabled={disabled}
                className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-60"
              />
            </div>
          </div>
        )}

        {error && (
          <p className="text-sm text-danger" role="alert">{error}</p>
        )}
      </form>
    </section>
  );
}
