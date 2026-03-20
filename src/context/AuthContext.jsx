import { createContext, useEffect, useState } from 'react'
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
 */
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let unsubscribe = () => {}

    // Safety net: resolve loading within 3 s even if Firebase stalls or is misconfigured
    const timeout = setTimeout(() => setLoading(false), 3000)

    try {
      unsubscribe = onAuthChanged((user) => {
        clearTimeout(timeout)
        setCurrentUser(user)
        setLoading(false)

        // Create Firestore user doc in the background — does NOT block loading state
        if (user) {
          createUserDocument(user).catch((err) =>
            console.warn('[AuthProvider] Could not create user document:', err.message)
          )
        }
      })
    } catch (err) {
      // Firebase not configured (missing .env) — degrade gracefully
      clearTimeout(timeout)
      console.warn('[AuthProvider] Firebase not initialised:', err.message)
      setLoading(false)
    }

    return () => {
      clearTimeout(timeout)
      unsubscribe()
    }
  }, [])

  return (
    <AuthContext.Provider value={{ currentUser, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export { AuthContext }
export default AuthContext


