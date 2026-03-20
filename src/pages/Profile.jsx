import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { signOutUser } from '../firebase/auth'
import { updateProfile } from 'firebase/auth'
import { auth } from '../firebase/firebaseConfig'

export default function Profile() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()

  const [editing, setEditing] = useState(false)
  const [displayName, setDisplayName] = useState(currentUser?.displayName || '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const initials = currentUser
    ? (currentUser.displayName || currentUser.email || 'U')
        .split(' ')
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U'

  const handleSaveName = async (e) => {
    e.preventDefault()
    if (!displayName.trim()) return setError('Name cannot be empty.')
    setSaving(true)
    setError('')
    try {
      await updateProfile(auth.currentUser, { displayName: displayName.trim() })
      setSaved(true)
      setEditing(false)
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      setError('Failed to update name. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleSignOut = async () => {
    await signOutUser()
    navigate('/')
  }

  const joinedDate = currentUser?.metadata?.creationTime
    ? new Date(currentUser.metadata.creationTime).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric',
      })
    : null

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 md:px-8 max-w-screen-xl mx-auto">
      <h1 className="text-3xl md:text-4xl font-black text-white mb-8">My Profile</h1>

      <div className="max-w-2xl space-y-5">

        {/* Avatar + Identity Card */}
        <div className="bg-zinc-900/60 border border-white/10 rounded-2xl p-6 flex items-center gap-6">
          {currentUser?.photoURL ? (
            <img
              src={currentUser.photoURL}
              alt="avatar"
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-full object-cover ring-4 ring-brand-red/40 shrink-0"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-brand-red flex items-center justify-center text-white font-black text-2xl shrink-0">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-white font-bold text-xl truncate">
              {currentUser?.displayName || 'OpenFlix User'}
            </p>
            <p className="text-gray-400 text-sm truncate">{currentUser?.email}</p>
            {joinedDate && (
              <p className="text-gray-600 text-xs mt-1">Member since {joinedDate}</p>
            )}
          </div>
        </div>

        {/* Display Name Editor */}
        <div className="bg-zinc-900/60 border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">Display Name</h2>
            {!editing && (
              <button
                onClick={() => { setEditing(true); setSaved(false) }}
                className="text-brand-red hover:text-red-400 text-sm font-medium transition-colors"
              >
                Edit
              </button>
            )}
          </div>

          {editing ? (
            <form onSubmit={handleSaveName} className="space-y-3">
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                autoFocus
                placeholder="Your display name"
                className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-red text-sm"
              />
              {error && <p className="text-red-400 text-sm">{error}</p>}
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary py-2 px-5 text-sm rounded-xl disabled:opacity-60 flex items-center gap-2"
                >
                  {saving
                    ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => { setEditing(false); setDisplayName(currentUser?.displayName || '') }}
                  className="px-5 py-2 text-sm text-gray-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="flex items-center gap-2">
              <p className="text-gray-300 text-sm">
                {currentUser?.displayName || <span className="text-gray-600 italic">Not set</span>}
              </p>
              {saved && (
                <span className="text-green-400 text-xs flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Saved
                </span>
              )}
            </div>
          )}
        </div>

        {/* Account Info */}
        <div className="bg-zinc-900/60 border border-white/10 rounded-2xl p-6 space-y-4">
          <h2 className="text-white font-semibold">Account</h2>
          <InfoRow label="Email" value={currentUser?.email} />
          <InfoRow label="Sign-in method" value={
            currentUser?.providerData?.[0]?.providerId === 'google.com' ? 'Google' : 'Email / Password'
          } />
          <InfoRow label="UID" value={currentUser?.uid} mono />
        </div>

        {/* Quick Links */}
        <div className="bg-zinc-900/60 border border-white/10 rounded-2xl p-6 space-y-2">
          <h2 className="text-white font-semibold mb-3">Quick Links</h2>
          <ActionLink label="My Watchlist" icon="📋" onClick={() => navigate('/watchlist')} />
          <ActionLink label="Browse Titles" icon="🎬" onClick={() => navigate('/browse')} />
        </div>

        {/* Sign Out */}
        <div className="bg-zinc-900/60 border border-red-500/20 rounded-2xl p-6">
          <h2 className="text-white font-semibold mb-1">Sign Out</h2>
          <p className="text-gray-500 text-sm mb-4">You'll be redirected to the home page.</p>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-red-400 border border-red-500/30 hover:bg-red-500/10 rounded-xl transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign Out
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Small helpers ─────────────────────────────────────────────────────────────
function InfoRow({ label, value, mono }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 border-b border-white/5 last:border-0">
      <span className="text-gray-500 text-sm shrink-0">{label}</span>
      <span className={`text-gray-300 text-sm text-right break-all ${mono ? 'font-mono text-xs' : ''}`}>
        {value || '—'}
      </span>
    </div>
  )
}

function ActionLink({ label, icon, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors text-left"
    >
      <span className="text-lg">{icon}</span>
      <span className="text-gray-300 text-sm font-medium">{label}</span>
      <svg className="w-4 h-4 text-gray-600 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </button>
  )
}
