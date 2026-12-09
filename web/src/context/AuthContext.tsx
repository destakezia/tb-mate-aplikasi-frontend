import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { onUnauthorized, tokenStore } from '@/api/client'
import { authApi } from '@/api/services'
import type { LoginPayload, User } from '@/types'

interface AuthState {
  user: User | null
  status: 'loading' | 'authenticated' | 'guest'
  login: (p: LoginPayload, remember?: boolean) => Promise<void>
  logout: () => Promise<void>
  setUser: (u: User) => void
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient()
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthState['status']>(tokenStore.get() ? 'loading' : 'guest')

  // Pulihkan sesi dari token tersimpan
  useEffect(() => {
    if (!tokenStore.get()) return
    authApi
      .me()
      .then((u) => {
        setUser(u)
        setStatus('authenticated')
      })
      .catch(() => {
        tokenStore.set(null)
        setStatus('guest')
      })
  }, [])

  useEffect(
    () =>
      onUnauthorized(() => {
        setUser(null)
        setStatus('guest')
        qc.clear()
      }),
    [qc],
  )

  const login = useCallback(async (p: LoginPayload, remember = true) => {
    const res = await authApi.login(p)
    tokenStore.set(res.token, remember)
    setUser(res.user)
    setStatus('authenticated')
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      /* abaikan */
    }
    tokenStore.set(null)
    setUser(null)
    setStatus('guest')
    qc.clear()
  }, [qc])

  const value = useMemo(() => ({ user, status, login, logout, setUser }), [user, status, login, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam <AuthProvider>')
  return ctx
}
