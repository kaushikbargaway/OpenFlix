import {
  doc,
  getDoc,
  setDoc,
  collection,
  addDoc,
  deleteDoc,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from './firebaseConfig'

// ─── User Documents ──────────────────────────────────────────────────────────

/**
 * Create a user document in /users/{uid} on first sign-in.
 * Uses setDoc with { merge: true } so it's safe to call on every login.
 * @param {import('firebase/auth').User} user
 * @returns {Promise<void>}
 */
export const createUserDocument = async (user) => {
  if (!user) return
  const userRef = doc(db, 'users', user.uid)
  await setDoc(
    userRef,
    {
      uid:         user.uid,
      email:       user.email,
      displayName: user.displayName || '',
      photoURL:    user.photoURL || '',
      createdAt:   serverTimestamp(),
    },
    { merge: true }
  )
}

/**
 * Fetch the Firestore profile document for a user.
 * @param {string} uid
 * @returns {Promise<Object|null>} User data or null if not found
 */
export const getUserDocument = async (uid) => {
  if (!uid) return null
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

// ─── Watchlist ────────────────────────────────────────────────────────────────

/**
 * Add a movie/show to the user's watchlist sub-collection.
 * /users/{uid}/watchlist/{movieId}
 * @param {string} uid
 * @param {string|number} movieId
 * @param {Object} movieData  Snapshot of movie data to store
 * @returns {Promise<void>}
 */
export const addToWatchlist = async (uid, movieId, movieData) => {
  const ref = doc(db, 'users', uid, 'watchlist', String(movieId))
  await setDoc(ref, {
    ...movieData,
    addedAt: serverTimestamp(),
  })
}

/**
 * Remove a title from the user's watchlist.
 * @param {string} uid
 * @param {string|number} movieId
 * @returns {Promise<void>}
 */
export const removeFromWatchlist = async (uid, movieId) => {
  const ref = doc(db, 'users', uid, 'watchlist', String(movieId))
  await deleteDoc(ref)
}

/**
 * Fetch all titles from the user's watchlist.
 * @param {string} uid
 * @returns {Promise<Object[]>}
 */
export const getWatchlist = async (uid) => {
  const colRef = collection(db, 'users', uid, 'watchlist')
  const snap = await getDocs(colRef)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}
