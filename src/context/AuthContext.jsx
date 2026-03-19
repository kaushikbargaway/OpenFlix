import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthChanged } from '../firebase/auth'
import { createUserDocument } from '../firebase/firestore'

// ─── Context ─────────────────────────────────────────────────────────────────
const AuthContext = createContext(null)

// ─── Provider ────────────────────────────────────────────────────────────────
/**
 * Wrap your app with <AuthProvider> to make auth state available everywhere.
 *
 * Exposed values:
 *   currentUser  — Firebase User object or null (null = not signed in)
 *   loading      — true while the initial auth check is still pending
 *
 * NOTE: Children are always rendered. Use the `loading` flag in individual
 * components if you need to show a spinner before auth resolves.
 */
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let unsubscribe = () => {}

    try {
      unsubscribe = onAuthChanged(async (user) => {
        if (user) {
          // Ensure a Firestore user document exists on first login
          try {
            await createUserDocument(user)
          } catch (err) {
            console.warn('[AuthProvider] Could not create user document:', err.message)
          }
        }
        setCurrentUser(user)
        setLoading(false)
      })
    } catch (err) {
      // Firebase not configured (missing .env) — degrade gracefully
      console.warn('[AuthProvider] Firebase not initialised:', err.message)
      setLoading(false)
    }

    return unsubscribe
  }, [])

  return (
    <AuthContext.Provider value={{ currentUser, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export { AuthContext }
export default AuthContext

