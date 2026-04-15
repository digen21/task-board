import { io, type Socket } from "socket.io-client"

const SOCKET_URL =
  import.meta.env.VITE_API_BASE_URL?.replace("/api", "") ||
  "http://localhost:5000"

let socket: Socket | null = null

export function connectSocket(token: string) {
  // If already connected with same token, return existing socket
  if (socket?.connected) return socket

  // If connecting, destroy old one first
  if (socket) {
    socket.disconnect()
    socket = null
  }

  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ["websocket"],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5,
  })

  socket.on("connect", () => {
    console.log("[SOCKET] Connected:", socket?.id)
  })

  socket.on("disconnect", () => {
    console.log("[SOCKET] Disconnected")
  })

  socket.on("connect_error", (err) => {
    console.error("[SOCKET] Connection error:", err.message)
  })

  return socket
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}

export function getSocket() {
  return socket
}
