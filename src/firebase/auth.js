import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'
import { auth, googleProvider } from './firebaseConfig'

/**
 * Register a new user with email and password.
 * Optionally sets a display name on the created user.
 * @param {string} email
 * @param {string} password
 * @param {string} [displayName]
 * @returns {Promise<import('firebase/auth').UserCredential>}
 */
export const signUpWithEmail = async (email, password, displayName = '') => {
  if (!auth) throw new Error('Firebase is not configured. Add credentials to .env')
  const credential = await createUserWithEmailAndPassword(auth, email, password)
  if (displayName) {
    await updateProfile(credential.user, { displayName })
  }
  return credential
}

/**
 * Sign in an existing user with email and password.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<import('firebase/auth').UserCredential>}
 */
export const signInWithEmail = (email, password) => {
  if (!auth) throw new Error('Firebase is not configured. Add credentials to .env')
  return signInWithEmailAndPassword(auth, email, password)
}

/**
 * Sign in / register via Google OAuth popup.
 * @returns {Promise<import('firebase/auth').UserCredential>}
 */
export const signInWithGoogle = () => {
  if (!auth) throw new Error('Firebase is not configured. Add credentials to .env')
  return signInWithPopup(auth, googleProvider)
}

/**
 * Sign the current user out.
 * @returns {Promise<void>}
 */
export const signOutUser = () => {
  if (!auth) return Promise.resolve()
  return signOut(auth)
}

/**
 * Subscribe to auth state changes.
 * When Firebase is not configured, immediately calls callback(null) and returns
 * a no-op unsubscribe so AuthContext resolves the loading state correctly.
 * @param {(user: import('firebase/auth').User | null) => void} callback
 * @returns {import('firebase/auth').Unsubscribe}
 */
export const onAuthChanged = (callback) => {
  if (!auth) {
    // No Firebase — resolve immediately with no user
    callback(null)
    return () => {}
  }
  return onAuthStateChanged(auth, callback)
}

