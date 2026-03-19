import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'

/**
 * Convenience hook to consume the AuthContext.
 *
 * Returns { currentUser, loading }
 *
 * Usage:
 *   const { currentUser, loading } = useAuth()
 */
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside an <AuthProvider>')
  }
  return context
}
