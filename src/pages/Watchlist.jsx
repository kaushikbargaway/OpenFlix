import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getWatchlist, removeFromWatchlist } from '../firebase/firestore'
import { formatRating } from '../utils/helpers'

export default function Watchlist() {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const [watchlist, setWatchlist] = useState([])
  const [loading, setLoading] = useState(true)
  const [removing, setRemoving] = useState(null)

  useEffect(() => {
    if (!currentUser) return
    fetchWatchlist()
  }, [currentUser])

  const fetchWatchlist = async () => {
    setLoading(true)
    try {
      const items = await getWatchlist(currentUser.uid)
      setWatchlist(items)
    } catch (err) {
      console.error('Failed to fetch watchlist:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleRemove = async (movieId) => {
    setRemoving(movieId)
    try {
      await removeFromWatchlist(currentUser.uid, movieId)
      setWatchlist((prev) => prev.filter((m) => m.id !== movieId))
    } catch (err) {
      console.error('Failed to remove from watchlist:', err)
    } finally {
      setRemoving(null)
    }
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 md:px-8 max-w-screen-xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-black text-white mb-1">My Watchlist</h1>
        {!loading && (
          <p className="text-gray-400 text-sm">
            {watchlist.length} title{watchlist.length !== 1 ? 's' : ''} saved
          </p>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-10 h-10 border-4 border-brand-red border-t-transparent rounded-full animate-spin" />
        </div>
      ) : watchlist.length === 0 ? (
        /* Empty state */
        <div className="text-center py-24">
          <div className="text-7xl mb-5">🎬</div>
          <h2 className="text-2xl font-bold text-white mb-2">Your watchlist is empty</h2>
          <p className="text-gray-400 mb-8 max-w-sm mx-auto">
            Browse movies and TV shows, then add them here to watch later.
          </p>
          <button onClick={() => navigate('/browse')} className="btn-primary px-8">
            Browse Titles
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {watchlist.map((movie) => (
            <div key={movie.id} className="group relative">
              {/* Card */}
              <div
                className="card cursor-pointer"
                onClick={() => navigate(`/movie/${movie.id}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && navigate(`/movie/${movie.id}`)}
              >
                <div className="aspect-[2/3] overflow-hidden relative">
                  <img
                    src={movie.poster}
                    alt={movie.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <div className="p-3">
                  <h3 className="text-white font-semibold text-sm truncate">{movie.title}</h3>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-yellow-400 text-xs font-medium">
                      ★ {formatRating(movie.rating)}
                    </span>
                    <span className="text-gray-500 text-xs">{movie.year}</span>
                  </div>
                  <span className="text-brand-red text-xs font-medium mt-0.5 block">{movie.genre}</span>
                </div>
              </div>

              {/* Remove button — appears on hover */}
              <button
                onClick={(e) => { e.stopPropagation(); handleRemove(movie.id) }}
                disabled={removing === movie.id}
                className="absolute top-2 right-2 w-7 h-7 bg-black/70 hover:bg-red-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all text-white text-xs disabled:opacity-50"
                aria-label="Remove from watchlist"
                title="Remove from watchlist"
              >
                {removing === movie.id ? (
                  <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
