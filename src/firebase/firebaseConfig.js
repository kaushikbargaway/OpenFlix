import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// All values are read from VITE_FIREBASE_* environment variables.
// Copy .env.example → .env and fill in your Firebase project credentials.
const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
}

// Only initialise Firebase when a valid config is present.
// Without a real .env the app renders normally but auth/db calls will be no-ops.
const isConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId)

let app = null
let auth = null
let googleProvider = null
let db = null

if (isConfigured) {
  app = initializeApp(firebaseConfig)

  auth = getAuth(app)

  googleProvider = new GoogleAuthProvider()
  googleProvider.setCustomParameters({ prompt: 'select_account' })

  db = getFirestore(app)
} else {
  console.warn(
    '[Firebase] No configuration found. Copy .env.example → .env and add your Firebase credentials to enable auth and Firestore.'
  )
}

export { app, auth, googleProvider, db }

