import { useState } from "react"
import type { User } from "../types"
import { AuthContext } from "../hooks/useAuthContext"

export function AuthProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const raw = localStorage.getItem("user")
      return raw ? (JSON.parse(raw) as User) : null
    } catch {
      return null
    }
  })

  const handleUserChange = (user: User | null) => {
    setUser(user)
    if (user) {
      localStorage.setItem("user", JSON.stringify(user))
    } else {
      localStorage.removeItem("user")
    }
  }

  return (
    <AuthContext.Provider
      value={{ user, setUser: handleUserChange }}
    >
      {children}
    </AuthContext.Provider>
  )
}
