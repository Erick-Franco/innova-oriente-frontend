import { useEffect, useState } from 'react'
import { get, post, saveToken, storedToken } from '../../shared/api'
import type { User } from '../../shared/types/user'

/** Owns authenticated server state and session lifecycle. */
export function useSession() {
  const [user, setUser] = useState<User | null>(null)
  const [checking, setChecking] = useState(Boolean(storedToken()))

  useEffect(() => {
    if (!storedToken()) {
      setChecking(false)
      return
    }
    get<User>('/auth/me')
      .then(setUser)
      .catch(() => { saveToken(null); setUser(null) })
      .finally(() => setChecking(false))
  }, [])

  useEffect(() => {
    const expireSession = () => { saveToken(null); setUser(null) }
    window.addEventListener('innova:unauthorized', expireSession)
    return () => window.removeEventListener('innova:unauthorized', expireSession)
  }, [])

  async function refreshUser(fallback?: User) {
    try { setUser(await get<User>('/auth/me')) }
    catch { if (fallback) setUser({ ...fallback, debe_cambiar_password: false }) }
  }

  async function signOut() {
    try { await post('/auth/logout') } catch { /* Expire the local session even when the API is unavailable. */ }
    saveToken(null)
    setUser(null)
  }

  return { user, checking, signIn: setUser, refreshUser, signOut }
}
