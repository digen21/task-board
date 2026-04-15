import api from "@/services/api"

// ─── Types ───────────────────────────────────────────────────────────

export interface RegisterInput {
  name: string
  email: string
  password: string
}

export interface LoginInput {
  email: string
  password: string
}

export interface TaskCreateInput {
  title: string
  description?: string
  status?: "todo" | "in-progress" | "done"
  priority?: "low" | "medium" | "high"
  assignedTo?: string
  dueDate?: string
}

export interface TaskUpdateInput {
  title?: string
  description?: string
  status?: "todo" | "in-progress" | "done"
  priority?: "low" | "medium" | "high"
  assignedTo?: string
  dueDate?: string
}

export interface TaskStatusUpdateInput {
  status: "todo" | "in-progress" | "done"
}

export interface TaskFilters {
  status?: "todo" | "in-progress" | "done"
  priority?: "low" | "medium" | "high"
}

export interface User {
  _id: string
  name: string
  email: string
  role: "admin" | "member"
  createdAt?: string
}

export interface Task {
  _id: string
  title: string
  description?: string
  status: "todo" | "in-progress" | "done"
  priority: "low" | "medium" | "high"
  assignedTo: User
  createdBy: User
  dueDate?: string
  createdAt: string
  updatedAt: string
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

// ─── Endpoints ───────────────────────────────────────────────────────

// Auth Endpoints
export const authApi = {
  register: (data: RegisterInput) =>
    api.post<ApiResponse<{ user: User; token: string }>>(
      "/auth/register",
      data
    ),
  login: (data: LoginInput) =>
    api.post<ApiResponse<{ user: User; token: string }>>("/auth/login", data),
}

// Users Endpoints (Admin only)
export const usersApi = {
  getAll: () => api.get<ApiResponse<User[]>>("/users"),
  create: (data: {
    name: string
    email: string
    password: string
    role: string
  }) => api.post<ApiResponse<User>>("/users", data),
}

// Tasks Endpoints
export const tasksApi = {
  getAll: (params: TaskFilters = {}) =>
    api.get<ApiResponse<Task[]>>("/tasks", { params }),
  create: (data: TaskCreateInput) =>
    api.post<ApiResponse<Task>>("/tasks", data),
  update: (id: string, data: TaskUpdateInput) =>
    api.put<ApiResponse<Task>>(`/tasks/${id}`, data),
  delete: (id: string) => api.delete<ApiResponse<null>>(`/tasks/${id}`),
  updateStatus: (id: string, data: TaskStatusUpdateInput) =>
    api.patch<ApiResponse<Task>>(`/tasks/${id}/status`, data),
}
