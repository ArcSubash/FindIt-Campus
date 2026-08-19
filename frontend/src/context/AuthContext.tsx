import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import type { User } from '../types'
import { authService } from '../services/authService'

interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<User>
  register: (data: {
    name: string
    email: string
    password: string
    department?: string
    studentId?: string
  }) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const stored = authService.getStoredUser()
    if (stored && authService.isAuthenticated()) {
      setUser(stored)
      // Refresh from server
      authService.getMe()
        .then(fresh => {
          setUser(fresh)
          localStorage.setItem('findit_user', JSON.stringify(fresh))
        })
        .catch(() => {
          authService.clearSession()
          setUser(null)
        })
        .finally(() => setIsLoading(false))
    } else {
      setIsLoading(false)
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const auth = await authService.login(email, password)
    authService.saveSession(auth)
    const newUser = {
      id: auth.userId,
      name: auth.name,
      email: auth.email,
      role: auth.role as User['role'],
      profileImage: auth.profileImage,
    }
    setUser(newUser)
    return newUser
  }, [])

  const register = useCallback(async (data: {
    name: string; email: string; password: string; department?: string; studentId?: string
  }) => {
    const auth = await authService.register(data)
    authService.saveSession(auth)
    setUser({
      id: auth.userId,
      name: auth.name,
      email: auth.email,
      role: auth.role as User['role'],
      profileImage: auth.profileImage,
    })
  }, [])

  const logout = useCallback(() => {
    authService.clearSession()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      register,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
