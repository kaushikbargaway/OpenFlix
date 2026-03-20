import { useState, useEffect, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import MovieCard from '../components/MovieCard'
import tmdbService, { hasTmdbKey } from '../services/tmdbService'
import { adaptTmdbList, adaptTmdbItem } from '../utils/tmdbAdapter'
import { MOCK_MOVIES } from '../utils/mockData'

const GENRE_LIST = ['All', 'Action', 'Drama', 'Sci-Fi', 'Thriller', 'Horror', 'Fantasy', 'Adventure', 'Comedy', 'Romance']

export default function Browse() {
  const [searchParams] = useSearchParams()
  const queryParam = searchParams.get('q') || ''
  const typeParam  = searchParams.get('type') || 'all'

  const [activeGenre, setActiveGenre] = useState('All')
  const [sortBy, setSortBy]           = useState('rating')
  const [movies, setMovies]           = useState([])
  const [loading, setLoading]         = useState(true)
  const [error, setError]             = useState(null)
  const debounceRef = useRef(null)

  useEffect(() => {
    clearTimeout(debounceRef.current)
    setLoading(true)
    setError(null)

    const doFetch = async () => {
      try {
        if (!hasTmdbKey()) {
          // Fallback to mock data
          setMovies(MOCK_MOVIES)
          setLoading(false)
          return
        }

        if (queryParam) {
          // Live search
          const result = await tmdbService.search(queryParam)
          setMovies(result?.items?.map(adaptTmdbItem) ?? [])
        } else {
          // Default: load popular movies + popular TV
          const [movieData, tvData] = await Promise.all([
            tmdbService.getPopularMovies(),
            tmdbService.getPopularTv(),
          ])
          const combined = [
            ...adaptTmdbList(movieData ?? []),
            ...adaptTmdbList(tvData   ?? []),
          ]
          setMovies(combined)
        }
      } catch (err) {
        console.error('[Browse] fetch failed:', err)
        setError('Failed to load titles. Showing cached data.')
        setMovies(MOCK_MOVIES)
      } finally {
        setLoading(false)
      }
    }

    // Debounce search queries by 400ms; load immediately otherwise
    if (queryParam) {
      debounceRef.current = setTimeout(doFetch, 400)
    } else {
      doFetch()
    }

    return () => clearTimeout(debounceRef.current)
  }, [queryParam])

  // Client-side filtering + sorting
  const filtered = useMemo(() => {
    let result = [...movies]

    if (typeParam === 'movie') result = result.filter((m) => m.type === 'movie')
    if (typeParam === 'tv')    result = result.filter((m) => m.type === 'tv')

    if (activeGenre !== 'All') {
      result = result.filter((m) =>
        m.genre?.toLowerCase() === activeGenre.toLowerCase()
      )
    }

    if (sortBy === 'rating') result.sort((a, b) => b.rating - a.rating)
    if (sortBy === 'year')   result.sort((a, b) => b.year - a.year)
    if (sortBy === 'title')  result.sort((a, b) => a.title.localeCompare(b.title))

    return result
  }, [movies, activeGenre, sortBy, typeParam])

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 md:px-8 max-w-screen-xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-black text-white mb-2">
          {queryParam ? `Results for "${queryParam}"` : 'Browse'}
        </h1>
        <p className="text-gray-400 text-sm">
          {loading ? 'Searching…' : `${filtered.length} title${filtered.length !== 1 ? 's' : ''} found`}
        </p>
        {error && <p className="text-yellow-500 text-xs mt-1">{error}</p>}
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        {/* Genre Filter */}
        <div className="flex flex-wrap gap-2">
          {GENRE_LIST.map((g) => (
            <button
              key={g}
              onClick={() => setActiveGenre(g)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                activeGenre === g
                  ? 'bg-brand-red border-brand-red text-white'
                  : 'border-white/20 text-gray-400 hover:border-white/40 hover:text-white'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="sm:ml-auto bg-brand-card border border-white/20 text-white rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-red"
        >
          <option value="rating">Sort: Rating</option>
          <option value="year">Sort: Year</option>
          <option value="title">Sort: Title (A–Z)</option>
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="rounded-xl overflow-hidden bg-white/5 animate-pulse">
              <div className="aspect-[2/3] bg-white/10" />
              <div className="p-3 space-y-2">
                <div className="h-3 bg-white/10 rounded w-3/4" />
                <div className="h-2 bg-white/5 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🎬</div>
          <h2 className="text-2xl font-bold text-white mb-2">No Results Found</h2>
          <p className="text-gray-400">Try a different search or genre filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filtered.map((movie) => (
            <MovieCard key={`${movie.type}-${movie.id}`} movie={movie} />
          ))}
        </div>
      )}
    </div>
  )
}

