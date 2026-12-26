export type Priority = "low" | "medium" | "high";

export interface Todo {
  id: number;
  title: string;
  description: string | null;
  priority: Priority;
  due_date: string | null; // YYYY-MM-DD
  is_completed: number; // 0 or 1 (SQLite integer)
  created_at: string;
  updated_at: string;
}

export interface TodoCreateInput {
  title: string;
  description?: string | null;
  priority?: Priority;
  due_date?: string | null;
}

export interface TodoUpdateInput {
  title?: string;
  description?: string | null;
  priority?: Priority;
  due_date?: string | null;
}

export type FilterStatus = "all" | "active" | "completed";

