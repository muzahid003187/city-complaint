import { createContext, useContext, useState } from 'react'
import { authApi, clearAuth, getSavedUser, saveAuth } from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedUser())

  const login = async (email, password) => {
    const data = await authApi.login({ email, password })
    saveAuth(data)
    setUser(data.user)
    return data.user
  }

  const register = async (name, email, password) => {
    const data = await authApi.register({ name, email, password })
    saveAuth(data)
    setUser(data.user)
    return data.user
  }

  const logout = async () => {
    await authApi.logout()
    clearAuth()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
