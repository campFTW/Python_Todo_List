"use client";

import type { FilterStatus } from "@/types/types";

interface TodoFiltersProps {
  filter: FilterStatus;
  onChange: (filter: FilterStatus) => void;
  counts: {
    all: number;
    active: number;
    completed: number;
  };
}

const filters: { value: FilterStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
];

export default function TodoFilters({
  filter,
  onChange,
  counts,
}: TodoFiltersProps) {
  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="tablist"
      aria-label="Filter tasks"
    >
      {filters.map((f) => {
        const isActive = filter === f.value;
        const count = counts[f.value];
        return (
          <button
            key={f.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(f.value)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              isActive
                ? "bg-accent text-white shadow-sm"
                : "bg-surface-muted text-muted hover:bg-border/60 hover:text-foreground"
            }`}
          >
            <span>{f.label}</span>
            <span
              className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none ${
                isActive
                  ? "bg-white/20 text-white"
                  : "bg-surface text-muted"
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}