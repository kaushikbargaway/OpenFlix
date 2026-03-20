import { useEffect, useState, useRef } from 'react'
import youtubeService, { STATIC_FREE_MOVIES, hasYoutubeKey } from '../services/youtubeService'

// YouTube logo SVG
function YTLogo({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  )
}

// Individual movie card for YouTube free movies
function YTMovieCard({ movie, onPlay }) {
  return (
    <div
      className="group relative bg-zinc-900 rounded-xl overflow-hidden cursor-pointer transition-transform duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/60"
      onClick={() => onPlay(movie)}
    >
      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden">
        <img
          src={movie.thumbnail}
          alt={movie.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            e.target.src = `https://img.youtube.com/vi/${movie.youtubeId}/hqdefault.jpg`
          }}
        />
        {/* Play overlay */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <div className="w-14 h-14 bg-red-600 rounded-full flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 transition-transform duration-300">
            <svg className="w-6 h-6 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
        {/* YouTube badge */}
        <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/75 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
          <YTLogo className="w-3 h-3 text-red-500" />
          <span>Free</span>
        </div>
        {/* Duration badge */}
        {movie.duration && (
          <div className="absolute bottom-2 right-2 bg-black/75 text-white text-xs px-2 py-0.5 rounded backdrop-blur-sm">
            {movie.duration}
          </div>
        )}
      </div>

      {/* Card info */}
      <div className="p-3">
        <h3 className="text-white font-semibold text-sm leading-snug line-clamp-1 mb-1">{movie.title}</h3>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>{movie.genre}</span>
          <span>{movie.year}</span>
        </div>
        {movie.description && (
          <p className="text-gray-500 text-xs mt-1.5 line-clamp-2 leading-snug">{movie.description}</p>
        )}
      </div>
    </div>
  )
}

// Modal player
function YTPlayerModal({ movie, onClose }) {
  const overlayRef = useRef(null)

  // Close on ESC
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current) onClose()
  }

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={handleOverlayClick}
    >
      <div className="relative w-full max-w-4xl">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute -top-10 right-0 text-white/70 hover:text-white transition-colors text-sm flex items-center gap-1"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
          Close (ESC)
        </button>

        {/* Title */}
        <div className="mb-3 flex items-center gap-2">
          <YTLogo className="w-5 h-5 text-red-500" />
          <h2 className="text-white font-bold text-lg">{movie.title}</h2>
        </div>

        {/* YouTube iframe */}
        <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-2xl shadow-black">
          <iframe
            src={`https://www.youtube.com/embed/${movie.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
            title={movie.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full"
          />
        </div>

        {/* Description */}
        {movie.description && (
          <p className="mt-3 text-gray-400 text-sm leading-relaxed line-clamp-3">{movie.description}</p>
        )}
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function YoutubeFree() {
  const [movies,   setMovies]   = useState([])
  const [loading,  setLoading]  = useState(true)
  const [playing,  setPlaying]  = useState(null)
  const [search,   setSearch]   = useState('')
  const [error,    setError]    = useState(null)
  const [usingKey, setUsingKey] = useState(false)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        if (hasYoutubeKey()) {
          const data = await youtubeService.getFreeMovies(40)
          if (data && data.length > 0) {
            setMovies(data)
            setUsingKey(true)
          } else {
            setMovies(STATIC_FREE_MOVIES)
          }
        } else {
          setMovies(STATIC_FREE_MOVIES)
        }
      } catch (err) {
        console.error('[YoutubeFree] Failed to fetch:', err)
        setError('Could not load movies from YouTube. Showing curated picks.')
        setMovies(STATIC_FREE_MOVIES)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtered = movies.filter((m) =>
    m.title.toLowerCase().includes(search.toLowerCase()) ||
    m.description?.toLowerCase().includes(search.toLowerCase()) ||
    m.genre?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      {/* Player modal */}
      {playing && (
        <YTPlayerModal movie={playing} onClose={() => setPlaying(null)} />
      )}

      <div className="min-h-screen bg-brand-dark pt-20 pb-16">
        {/* ── Header ── */}
        <div className="max-w-screen-xl mx-auto px-4 md:px-8 mb-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                {/* YouTube wordmark */}
                <div className="flex items-center gap-2 bg-red-600 text-white px-3 py-1.5 rounded-lg">
                  <YTLogo className="w-5 h-5" />
                  <span className="font-bold text-sm tracking-wide">YouTube</span>
                </div>
                <span className="text-zinc-500 text-sm font-medium">×</span>
                <span className="text-white font-bold text-sm tracking-wide">OPENFLIX</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-black text-white leading-tight">
                Free Movies
              </h1>
              <p className="text-gray-400 text-sm mt-1.5 max-w-lg">
                Officially free, ad-supported movies you can watch right now on YouTube — no subscription needed.
              </p>
            </div>

            {/* Search */}
            <div className="relative w-full md:w-72">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search free movies..."
                className="w-full bg-white/8 border border-white/15 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Status badge */}
          {!loading && (
            <div className="mt-4 flex items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${
                usingKey
                  ? 'bg-green-500/15 text-green-400 border border-green-500/20'
                  : 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/20'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${usingKey ? 'bg-green-400' : 'bg-yellow-400'}`} />
                {usingKey ? 'Live from YouTube API' : 'Curated picks — add VITE_YOUTUBE_API_KEY for live data'}
              </span>
              {error && <span className="text-xs text-red-400">{error}</span>}
            </div>
          )}
        </div>

        {/* ── Grid ── */}
        <div className="max-w-screen-xl mx-auto px-4 md:px-8">
          {loading ? (
            <div className="flex items-center justify-center py-24">
              <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-24 text-gray-500">
              <YTLogo className="w-12 h-12 mx-auto mb-4 text-gray-700" />
              <p className="text-lg font-medium">No movies found for "{search}"</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {filtered.map((movie) => (
                <YTMovieCard key={movie.id} movie={movie} onPlay={setPlaying} />
              ))}
            </div>
          )}
        </div>

        {/* ── Footer note ── */}
        {!loading && (
          <div className="max-w-screen-xl mx-auto px-4 md:px-8 mt-12 pt-6 border-t border-white/5">
            <div className="flex items-center gap-2 text-gray-600 text-xs">
              <YTLogo className="w-3.5 h-3.5 text-gray-600" />
              <span>All movies are hosted on and streamed from YouTube. Content availability may vary by region.</span>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
