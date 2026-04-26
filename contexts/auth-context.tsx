'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import type { User } from '@/lib/types'
import * as store from '@/lib/store'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (name: string, email: string, password: string, phone?: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  refreshUser: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const currentUser = store.getCurrentUser()
    setUser(currentUser)
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    const loggedUser = store.login(email, password)
    if (loggedUser) {
      setUser(loggedUser)
      return { success: true }
    }
    return { success: false, error: 'Email ou mot de passe incorrect' }
  }

  const register = async (name: string, email: string, password: string, phone?: string) => {
    const newUser = store.register(name, email, password, phone)
    if (newUser) {
      setUser(newUser)
      return { success: true }
    }
    return { success: false, error: 'Cet email est déjà utilisé' }
  }

  const logout = () => {
    store.logout()
    setUser(null)
  }

  const refreshUser = () => {
    const currentUser = store.getCurrentUser()
    setUser(currentUser)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
