import { createContext, useContext, useState, useEffect } from "react"
import { authApi } from "@/services/endpoints"
import { connectSocket, disconnectSocket } from "@/services/socket"

interface AuthContextType {
  user: {
    _id: string
    name: string
    email: string
    role: "admin" | "member"
  } | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<{
    _id: string
    name: string
    email: string
    role: "admin" | "member"
  } | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Restore user from localStorage on mount
    const stored = localStorage.getItem("user")
    const token = localStorage.getItem("token")
    if (stored && token) {
      try {
        setUser(JSON.parse(stored))
        connectSocket(token)
      } catch {
        setUser(null)
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    const res = await authApi.login({ email, password })
    localStorage.setItem("token", res.data.data.token)
    localStorage.setItem("user", JSON.stringify(res.data.data.user))
    setUser(res.data.data.user)
    connectSocket(res.data.data.token)
  }

  const register = async (name: string, email: string, password: string) => {
    const res = await authApi.register({ name, email, password })
    localStorage.setItem("token", res.data.data.token)
    localStorage.setItem("user", JSON.stringify(res.data.data.user))
    setUser(res.data.data.user)
  }

  const logout = () => {
    disconnectSocket()
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    setUser(null)
    window.location.href = "/login"
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
