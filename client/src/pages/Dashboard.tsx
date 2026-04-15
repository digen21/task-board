import { useEffect, useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Formik, Form, Field } from "formik"
import * as Yup from "yup"
import { tasksApi, usersApi, type Task, type User } from "@/services/endpoints"
import { getSocket } from "@/services/socket"
import { useAuth } from "@/context/AuthContext"

const COLUMNS: { key: Task["status"]; label: string; color: string }[] = [
  { key: "todo", label: "Todo", color: "bg-gray-100 border-gray-300" },
  {
    key: "in-progress",
    label: "In Progress",
    color: "bg-blue-50 border-blue-300",
  },
  { key: "done", label: "Done", color: "bg-green-50 border-green-300" },
]

const PRIORITY_COLORS: Record<Task["priority"], string> = {
  low: "bg-green-100 text-green-700",
  medium: "bg-yellow-100 text-yellow-700",
  high: "bg-red-100 text-red-700",
}

const STATUS_BADGE: Record<Task["status"], string> = {
  todo: "bg-gray-200 text-gray-700",
  "in-progress": "bg-blue-200 text-blue-700",
  done: "bg-green-200 text-green-700",
}

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const queryClient = useQueryClient()
  const [showCreate, setShowCreate] = useState(false)
  const [filterStatus, setFilterStatus] = useState<Task["status"] | "all">(
    "all"
  )
  const [filterPriority, setFilterPriority] = useState<
    Task["priority"] | "all"
  >("all")

  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ["tasks", filterStatus, filterPriority],
    queryFn: async () => {
      const params: Record<string, string> = {}
      if (filterStatus !== "all") params.status = filterStatus
      if (filterPriority !== "all") params.priority = filterPriority
      const res = await tasksApi.getAll(params)
      const payload = res.data.data as Task[] | { docs: Task[] }
      return Array.isArray(payload) ? payload : (payload.docs ?? [])
    },
  })

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Task["status"] }) =>
      tasksApi.updateStatus(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] })
    },
  })

  const deleteTask = useMutation({
    mutationFn: (id: string) => tasksApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] })
    },
  })

  const updateTask = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: { title?: string; priority?: Task["priority"]; dueDate?: string }
    }) => tasksApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] })
    },
  })

  // Real-time updates via socket
  useEffect(() => {
    const socket = getSocket()
    if (!socket) {
      console.warn("[Dashboard] Socket not available")
      return
    }

    const handleTaskCreated = (data: any) => {
      console.log("[Dashboard] task:created received", data)
      queryClient.invalidateQueries({ queryKey: ["tasks"] })
    }

    const handleStatusUpdated = (data: any) => {
      console.log("[Dashboard] task:statusUpdated received", data)
      queryClient.invalidateQueries({ queryKey: ["tasks"] })
    }

    socket.on("task:created", handleTaskCreated)
    socket.on("task:statusUpdated", handleStatusUpdated)

    return () => {
      socket.off("task:created", handleTaskCreated)
      socket.off("task:statusUpdated", handleStatusUpdated)
    }
  }, [queryClient])

  const grouped = COLUMNS.map((col) => ({
    ...col,
    tasks: tasks.filter((t: Task) => t.status === col.key),
  }))

  const isAdmin = user?.role === "admin"

  const { data: members = [] } = useQuery<User[]>({
    queryKey: ["users"],
    queryFn: async () => {
      if (!isAdmin) return []
      const res = await usersApi.getAll()
      const payload = res.data.data as User[] | { docs: User[] }
      return Array.isArray(payload) ? payload : (payload.docs ?? [])
    },
    enabled: isAdmin,
  })

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-6 py-4">
        <h1 className="text-2xl font-bold">Task Board</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">
            {user?.name} ({user?.role})
          </span>
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white transition hover:bg-blue-700"
          >
            + New Task
          </button>
          <button
            onClick={() => {
              document.cookie
                .split(";")
                .forEach(
                  (c) =>
                    (document.cookie = c
                      .replace(/^ +/, "")
                      .replace(
                        /=.*/,
                        "=;expires=" + new Date().toUTCString() + ";path=/"
                      ))
                )
              logout()
            }}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white transition hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 border-b px-6 py-3">
        <span className="text-sm font-medium text-gray-600">Filters:</span>
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-500">Status</label>
          <select
            value={filterStatus}
            onChange={(e) =>
              setFilterStatus(e.target.value as Task["status"] | "all")
            }
            className="rounded-md border border-gray-600 bg-gray-800 px-3 py-1.5 text-sm text-black focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="all">All</option>
            <option value="todo">Todo</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-500">Priority</label>
          <select
            value={filterPriority}
            onChange={(e) =>
              setFilterPriority(e.target.value as Task["priority"] | "all")
            }
            className="rounded-md border border-gray-600 bg-gray-800 px-3 py-1.5 text-sm text-black focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="all">All</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      {/* Create Task Modal */}
      {showCreate && (
        <CreateTaskModal
          onClose={() => setShowCreate(false)}
          isAdmin={isAdmin}
          members={members}
        />
      )}

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto overflow-y-visible p-6">
        <div className="flex min-w-max gap-6">
          {grouped.map((col) => (
            <div
              key={col.key}
              className={`w-80 rounded-lg border p-4 ${col.color}`}
            >
              <h2 className="mb-4 flex items-center justify-between font-semibold">
                {col.label}
                <span className="rounded-full bg-white/60 px-2 py-0.5 text-xs">
                  {col.tasks.length}
                </span>
              </h2>
              <div className="space-y-3 overflow-visible">
                {col.tasks.map((task: Task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    isAdmin={isAdmin}
                    members={members}
                    onUpdateStatus={(status) =>
                      updateStatus.mutate({ id: task._id, status })
                    }
                    onDelete={() => deleteTask.mutate(task._id)}
                    onUpdate={(data) =>
                      updateTask.mutate({ id: task._id, data })
                    }
                  />
                ))}
                {col.tasks.length === 0 && (
                  <p className="py-8 text-center text-sm text-gray-400">
                    No tasks
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function TaskCard({
  task,
  isAdmin,
  members,
  onUpdateStatus,
  onDelete,
  onUpdate,
}: {
  task: Task
  isAdmin: boolean
  members: User[]
  onUpdateStatus: (status: Task["status"]) => void
  onDelete: () => void
  onUpdate: (data: {
    title?: string
    priority?: Task["priority"]
    dueDate?: string
    assignedTo?: string
  }) => void
}) {
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState({
    title: task.title,
    priority: task.priority,
    dueDate: task.dueDate || "",
    assignedTo: task.assignedTo?._id || "",
  })

  const handleSave = () => {
    if (!editForm.title.trim()) return
    onUpdate(editForm)
    setEditing(false)
  }

  const statuses: Task["status"][] = ["todo", "in-progress", "done"]
  const statusLabels: Record<Task["status"], string> = {
    todo: "Todo",
    "in-progress": "In Progress",
    done: "Done",
  }

  return (
    <div className="rounded-lg bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-start justify-between gap-2">
        {editing ? (
          <input
            type="text"
            value={editForm.title}
            onChange={(e) =>
              setEditForm({ ...editForm, title: e.target.value })
            }
            className="flex-1 rounded border border-gray-300 px-2 py-1 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
            autoFocus
          />
        ) : (
          <h3
            className="cursor-pointer font-medium hover:text-blue-600"
            onClick={() => setEditing(true)}
          >
            {task.title}
          </h3>
        )}
        <div className="flex items-center gap-1">
          {editing && (
            <>
              <button
                onClick={handleSave}
                className="rounded px-1.5 py-0.5 text-xs font-medium text-green-600 hover:bg-green-50"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setEditForm({
                    title: task.title,
                    priority: task.priority,
                    dueDate: task.dueDate || "",
                    assignedTo: task.assignedTo?._id || "",
                  })
                  setEditing(false)
                }}
                className="rounded px-1.5 py-0.5 text-xs font-medium text-red-600 hover:bg-red-50"
              >
                Cancel
              </button>
            </>
          )}
          {isAdmin && (
            <button
              onClick={onDelete}
              className="text-xs text-red-500 hover:text-red-700"
            >
              ✕
            </button>
          )}
        </div>
      </div>
      {task.description && (
        <p className="mb-2 line-clamp-2 text-sm text-gray-600">
          {task.description}
        </p>
      )}
      <div className="mb-3 flex flex-wrap gap-2">
        {editing ? (
          <>
            <select
              value={editForm.priority}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  priority: e.target.value as Task["priority"],
                })
              }
              className="rounded border border-gray-300 bg-white px-2 py-1 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <input
              type="date"
              value={editForm.dueDate}
              onChange={(e) =>
                setEditForm({ ...editForm, dueDate: e.target.value })
              }
              className="rounded border border-gray-300 bg-white px-2 py-1 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            {isAdmin && (
              <select
                value={editForm.assignedTo}
                onChange={(e) =>
                  setEditForm({ ...editForm, assignedTo: e.target.value })
                }
                className="rounded border border-gray-300 bg-white px-2 py-1 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
            )}
          </>
        ) : (
          <>
            <span
              className={`rounded px-2 py-0.5 text-xs font-medium ${PRIORITY_COLORS[task.priority]}`}
            >
              {task.priority}
            </span>
            <span
              className={`rounded px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[task.status]}`}
            >
              {task.status}
            </span>
            {task.dueDate && (
              <span className="text-xs text-gray-500">
                Due: {new Date(task.dueDate).toLocaleDateString()}
              </span>
            )}
          </>
        )}
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">
          {task.assignedTo?.name || "Unassigned"}
        </span>
        <select
          value={task.status}
          onChange={(e) => onUpdateStatus(e.target.value as Task["status"])}
          className="rounded-md border border-gray-300 bg-transparent px-3 py-1.5 text-xs font-medium text-gray-700 shadow-sm hover:border-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 focus:outline-none"
        >
          {statuses.map((s) => (
            <option key={s} value={s}>
              {statusLabels[s]}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

function CreateTaskModal({
  onClose,
  isAdmin,
  members,
}: {
  onClose: () => void
  isAdmin: boolean
  members: User[]
}) {
  const queryClient = useQueryClient()

  const create = useMutation({
    mutationFn: (data: {
      title: string
      description?: string
      priority: Task["priority"]
      dueDate?: string
      assignedTo?: string
    }) => tasksApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] })
      onClose()
    },
  })

  const taskSchema = Yup.object({
    title: Yup.string().required("Title is required"),
    description: Yup.string(),
    priority: Yup.mixed<Task["priority"]>().oneOf(["low", "medium", "high"]),
    dueDate: Yup.string(),
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-lg bg-gray-900 p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Create Task</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-gray-400 transition hover:bg-gray-700 hover:text-white"
          >
            ✕
          </button>
        </div>
        <Formik
          initialValues={{
            title: "",
            description: "",
            priority: "medium" as Task["priority"],
            dueDate: "",
          }}
          validationSchema={taskSchema}
          onSubmit={(values) => {
            create.mutate(values)
          }}
        >
          {({ errors, touched }) => (
            <Form className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-300">
                  Title *
                </label>
                <Field
                  name="title"
                  placeholder="Enter task title"
                  className="w-full rounded-lg border border-gray-600 bg-gray-800 px-3 py-2 text-sm text-black placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                {errors.title && touched.title && (
                  <p className="mt-1 text-xs text-red-500">{errors.title}</p>
                )}
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-300">
                  Description
                </label>
                <Field
                  name="description"
                  as="textarea"
                  rows={3}
                  placeholder="Enter task description (optional)"
                  className="w-full rounded-lg border border-gray-600 bg-gray-800 px-3 py-2 text-sm text-black placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                {errors.description && touched.description && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.description}
                  </p>
                )}
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="mb-1 block text-sm font-medium text-gray-300">
                    Priority
                  </label>
                  <Field
                    name="priority"
                    as="select"
                    className="w-full rounded-lg border border-gray-600 bg-gray-800 px-3 py-2 text-sm text-black focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </Field>
                </div>
                <div className="flex-1">
                  <label className="mb-1 block text-sm font-medium text-gray-300">
                    Due Date
                  </label>
                  <Field
                    name="dueDate"
                    type="date"
                    placeholder="Select due date"
                    className="w-full rounded-lg border border-gray-600 bg-gray-800 px-3 py-2 text-sm text-black placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              {isAdmin && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-300">
                    Assign To
                  </label>
                  <Field
                    name="assignedTo"
                    as="select"
                    className="w-full rounded-lg border border-gray-600 bg-gray-800 px-3 py-2 text-sm text-black focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="">Auto-assign to me</option>
                    {members.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.name}
                      </option>
                    ))}
                  </Field>
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg bg-gray-700 px-4 py-2 text-sm text-white transition hover:bg-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={create.isPending}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {create.isPending ? "Creating..." : "Create"}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  )
}
