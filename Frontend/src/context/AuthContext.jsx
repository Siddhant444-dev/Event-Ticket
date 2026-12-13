import { createContext, useContext, useMemo, useState } from 'react'
import { api } from '../api'

const AuthContext = createContext(null)

function readSession() {
  try {
    const session = localStorage.getItem('event-ticket-session')
    return session ? JSON.parse(session) : null
  } catch {
    localStorage.removeItem('event-ticket-session')
    return null
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession)

  const authenticate = async (mode, payload) => {
    const response = await api[mode](payload)
    const nextSession = {
      token: response.token,
      username: response.username,
      role: response.role,
    }
    localStorage.setItem('event-ticket-token', response.token)
    localStorage.setItem('event-ticket-session', JSON.stringify(nextSession))
    setSession(nextSession)
    return nextSession
  }

  const logout = () => {
    localStorage.removeItem('event-ticket-token')
    localStorage.removeItem('event-ticket-session')
    setSession(null)
  }

  const value = useMemo(
    () => ({
      session,
      isAuthenticated: Boolean(session),
      isAdmin: session?.role === 'ADMIN',
      login: (payload) => authenticate('login', payload),
      register: (payload) => authenticate('register', payload),
      logout,
    }),
    [session],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
