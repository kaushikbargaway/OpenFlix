import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { signOutUser } from '../firebase/auth'

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Browse', path: '/browse' },
  { label: 'Movies', path: '/browse?type=movie' },
  { label: 'TV Shows', path: '/browse?type=tv' },
  { label: 'Free on YouTube', path: '/youtube-free' },
  { label: 'Anime', path: '/anime-youtube' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropOpen, setDropOpen] = useState(false)
  const [search, setSearch] = useState('')
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const dropRef = useRef(null)

  // Scroll listener
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setDropOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) {
      navigate(`/browse?q=${encodeURIComponent(search.trim())}`)
      setSearch('')
    }
  }

  const handleSignOut = async () => {
    setDropOpen(false)
    await signOutUser()
    navigate('/')
  }

  // Derive initials from displayName or email
  const initials = currentUser
    ? (currentUser.displayName || currentUser.email || 'U')
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
    : 'U'

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled
          ? 'bg-brand-dark/95 backdrop-blur-md shadow-lg shadow-black/40'
          : 'bg-gradient-to-b from-black/70 to-transparent'
        }`}
    >
      <div className="max-w-screen-xl mx-auto px-4 md:px-8 flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" className="shrink-0">
          <span className="text-brand-red font-black text-2xl tracking-tight">
            OPEN<span className="text-white">FLIX</span>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <ul className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <li key={link.label}>
              <NavLink
                to={link.path}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors duration-200 ${isActive ? 'text-white' : 'text-gray-400 hover:text-white'
                  }`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <form onSubmit={handleSearch} className="hidden sm:flex items-center">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search titles..."
              className="bg-white/10 border border-white/20 rounded-md px-3 py-1.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-red focus:border-transparent transition-all w-40 focus:w-52"
            />
          </form>

          {/* ── Auth Section ── */}
          {currentUser ? (
            /* User Avatar + Dropdown */
            <div className="relative" ref={dropRef}>
              <button
                onClick={() => setDropOpen((o) => !o)}
                className="flex items-center gap-2 focus:outline-none group"
                aria-label="User menu"
                aria-expanded={dropOpen}
              >
                {currentUser.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt="avatar"
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-transparent group-hover:ring-brand-red transition-all"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-brand-red flex items-center justify-center text-white font-bold text-xs ring-2 ring-transparent group-hover:ring-red-400 transition-all">
                    {initials}
                  </div>
                )}
                {/* Caret */}
                <svg
                  className={`hidden md:block w-3.5 h-3.5 text-gray-400 transition-transform ${dropOpen ? 'rotate-180' : ''}`}
                  fill="none" stroke="currentColor" viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Dropdown */}
              {dropOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-zinc-900/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl shadow-black/60 py-1.5 animate-in fade-in slide-in-from-top-1 duration-150">
                  {/* User info header */}
                  <div className="px-4 py-3 border-b border-white/10">
                    <p className="text-white text-sm font-semibold truncate">
                      {currentUser.displayName || 'OpenFlix User'}
                    </p>
                    <p className="text-gray-500 text-xs truncate mt-0.5">{currentUser.email}</p>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => { setDropOpen(false); navigate('/profile') }}
                      className="w-full text-left px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors flex items-center gap-2.5"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      Profile
                    </button>
                    <button
                      onClick={() => { setDropOpen(false); navigate('/watchlist') }}
                      className="w-full text-left px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors flex items-center gap-2.5"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                      </svg>
                      My Watchlist
                    </button>
                  </div>

                  <div className="border-t border-white/10 py-1">
                    <button
                      onClick={handleSignOut}
                      className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors flex items-center gap-2.5"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Not signed in — show Sign In / Sign Up */
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/login"
                className="text-sm font-medium text-gray-300 hover:text-white transition-colors px-3 py-1.5"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="text-sm font-semibold bg-brand-red hover:bg-red-700 text-white px-4 py-1.5 rounded-lg transition-colors"
              >
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden flex flex-col gap-1.5 p-1.5 rounded"
            aria-label="Toggle menu"
          >
            <span className={`block w-5 h-0.5 bg-white transition-all ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} />
            <span className={`block w-5 h-0.5 bg-white transition-all ${menuOpen ? 'opacity-0' : ''}`} />
            <span className={`block w-5 h-0.5 bg-white transition-all ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-brand-dark/95 backdrop-blur-md border-t border-white/10 px-4 py-4 flex flex-col gap-3">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.label}
              to={link.path}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `text-sm font-medium py-1 ${isActive ? 'text-white' : 'text-gray-400'}`
              }
            >
              {link.label}
            </NavLink>
          ))}

          {/* Mobile search */}
          <form onSubmit={handleSearch} className="flex items-center mt-1">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search titles..."
              className="flex-1 bg-white/10 border border-white/20 rounded-md px-3 py-1.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-red"
            />
          </form>

          {/* Mobile auth links */}
          <div className="border-t border-white/10 pt-3 mt-1 flex flex-col gap-2">
            {currentUser ? (
              <>
                <div className="flex items-center gap-3 mb-1">
                  {currentUser.photoURL ? (
                    <img src={currentUser.photoURL} alt="avatar" referrerPolicy="no-referrer" className="w-8 h-8 rounded-full" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-brand-red flex items-center justify-center text-white font-bold text-xs">
                      {initials}
                    </div>
                  )}
                  <div>
                    <p className="text-white text-sm font-medium">{currentUser.displayName || 'OpenFlix User'}</p>
                    <p className="text-gray-500 text-xs">{currentUser.email}</p>
                  </div>
                </div>
                <button onClick={() => { setMenuOpen(false); navigate('/profile') }} className="text-sm text-gray-300 text-left py-1">
                  Profile
                </button>
                <button onClick={() => { setMenuOpen(false); navigate('/watchlist') }} className="text-sm text-gray-300 text-left py-1">
                  My Watchlist
                </button>
                <button
                  onClick={() => { setMenuOpen(false); handleSignOut() }}
                  className="text-sm text-red-400 text-left py-1"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="text-sm text-gray-300 py-1">Sign In</Link>
                <Link to="/signup" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-brand-red py-1">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

