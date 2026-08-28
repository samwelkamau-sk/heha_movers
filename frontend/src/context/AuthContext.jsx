import { useState, useEffect } from 'react'
import api from '../api/client'
import { AuthContext } from './auth'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('sm_token'))

  // Restore session from a stored JWT on first load
  useEffect(() => {
    const t = localStorage.getItem('sm_token')
    if (!t) return
    api.get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => {
        localStorage.removeItem('sm_token')
        localStorage.removeItem('sm_user')
        setToken(null)
      })
  }, [])

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    const { access_token, user } = res.data
    localStorage.setItem('sm_token', access_token)
    localStorage.setItem('sm_user', JSON.stringify(user))
    setToken(access_token)
    setUser(user)
    return user
  }

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload)
    const { access_token, user } = res.data
    localStorage.setItem('sm_token', access_token)
    localStorage.setItem('sm_user', JSON.stringify(user))
    setToken(access_token)
    setUser(user)
    return user
  }

  const logout = () => {
    localStorage.removeItem('sm_token')
    localStorage.removeItem('sm_user')
    setToken(null)
    setUser(null)
  }

  const role = user?.role || null
  const isAuthenticated = !!token

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated, role, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  )
}
