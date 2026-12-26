import type { Todo, TodoCreateInput, TodoUpdateInput } from "@/types/types";

// All requests go to /api/* which Next.js rewrites to the Flask backend (see next.config.ts).
// This keeps the browser same-origin and avoids CORS issues.
const API_BASE = "/api";

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function parseJson<T>(response: Response): Promise<T> {
  const text = await response.text();
  if (!text) {
    // Some responses may have no body; treat as empty object.
    return {} as T;
  }
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new ApiError("Invalid JSON response from server.", response.status);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    cache: "no-store",
  });

  const data = await parseJson<T & { error?: string }>(response);

  if (!response.ok) {
    const message =
      (data && typeof data === "object" && "error" in data && data.error) ||
      `Request failed with status ${response.status}.`;
    throw new ApiError(String(message), response.status);
  }

  return data;
}

export async function getTasks(): Promise<Todo[]> {
  return request<Todo[]>("/tasks", { method: "GET" });
}

export async function getTask(id: number): Promise<Todo> {
  return request<Todo>(`/tasks/${id}`, { method: "GET" });
}

export async function createTask(
  input: TodoCreateInput
): Promise<{ message: string; task_id: number }> {
  return request<{ message: string; task_id: number }>("/tasks", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateTask(
  id: number,
  updates: TodoUpdateInput
): Promise<{ message: string; task: Todo }> {
  return request<{ message: string; task: Todo }>(`/tasks/${id}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
}

export async function deleteTask(id: number): Promise<{ message: string }> {
  return request<{ message: string }>(`/tasks/${id}`, {
    method: "DELETE",
  });
}

export async function toggleTaskCompletion(
  id: number,
  isCompleted: boolean
): Promise<{ message: string; task: Todo }> {
  return request<{ message: string; task: Todo }>(`/tasks/${id}/complete`, {
    method: "PATCH",
    body: JSON.stringify({ is_completed: isCompleted }),
  });
}

export { ApiError };
