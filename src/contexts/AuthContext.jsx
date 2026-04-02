import { createContext, useContext, useState, useEffect, useCallback } from "react"
import { authApi } from "@/api/auth"

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // On mount: verify existing token
  useEffect(() => {
    const token = localStorage.getItem("agendaia_access")
    if (!token) {
      setIsLoading(false)
      return
    }
    authApi.me()
      .then((data) => setUser(data))
      .catch(() => {
        localStorage.removeItem("agendaia_access")
        localStorage.removeItem("agendaia_refresh")
      })
      .finally(() => setIsLoading(false))
  }, [])

  const login = useCallback(async (email, password) => {
    const data = await authApi.login(email, password)
    localStorage.setItem("agendaia_access", data.access)
    localStorage.setItem("agendaia_refresh", data.refresh)
    setUser(data.user)
    return data
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem("agendaia_access")
    localStorage.removeItem("agendaia_refresh")
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider")
  return ctx
}
