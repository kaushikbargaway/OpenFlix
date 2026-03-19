import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import MovieCard from '../components/MovieCard'
import { MOCK_MOVIES, GENRES } from '../utils/mockData'

export default function Browse() {
  const [searchParams] = useSearchParams()
  const queryParam = searchParams.get('q') || ''
  const typeParam = searchParams.get('type') || 'all'

  const [activeGenre, setActiveGenre] = useState('All')
  const [sortBy, setSortBy] = useState('rating')

  const filtered = useMemo(() => {
    let result = [...MOCK_MOVIES]

    // Filter by type
    if (typeParam === 'movie') result = result.filter(m => m.type === 'movie')
    if (typeParam === 'tv') result = result.filter(m => m.type === 'tv')

    // Filter by search query
    if (queryParam) {
      result = result.filter(m =>
        m.title.toLowerCase().includes(queryParam.toLowerCase()) ||
        m.description.toLowerCase().includes(queryParam.toLowerCase())
      )
    }

    // Filter by genre
    if (activeGenre !== 'All') {
      result = result.filter(m => m.genre === activeGenre)
    }

    // Sort
    if (sortBy === 'rating') result.sort((a, b) => b.rating - a.rating)
    if (sortBy === 'year') result.sort((a, b) => b.year - a.year)
    if (sortBy === 'title') result.sort((a, b) => a.title.localeCompare(b.title))

    return result
  }, [activeGenre, sortBy, queryParam, typeParam])

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 md:px-8 max-w-screen-xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-black text-white mb-2">
          {queryParam ? `Results for "${queryParam}"` : 'Browse'}
        </h1>
        <p className="text-gray-400 text-sm">{filtered.length} title{filtered.length !== 1 ? 's' : ''} found</p>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        {/* Genre Filter */}
        <div className="flex flex-wrap gap-2">
          {GENRES.map(g => (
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
          onChange={e => setSortBy(e.target.value)}
          className="sm:ml-auto bg-brand-card border border-white/20 text-white rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-red"
        >
          <option value="rating">Sort: Rating</option>
          <option value="year">Sort: Year</option>
          <option value="title">Sort: Title</option>
        </select>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🎬</div>
          <h2 className="text-2xl font-bold text-white mb-2">No Results Found</h2>
          <p className="text-gray-400">Try a different search or genre filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filtered.map(movie => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  )
}
