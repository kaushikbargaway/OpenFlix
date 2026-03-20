import { useEffect, useState } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { MOCK_MOVIES } from '../utils/mockData'
import { formatRating } from '../utils/helpers'
import MovieRow from '../components/MovieRow'
import tmdbService, { hasTmdbKey, tmdbImage } from '../services/tmdbService'
import { adaptTmdbItem, adaptTmdbList } from '../utils/tmdbAdapter'

export default function MovieDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  // media_type can be passed via router state (from MovieCard)
  const mediaType = location.state?.mediaType ?? 'movie'

  const [movie,   setMovie]   = useState(null)
  const [similar, setSimilar] = useState([])
  const [loading, setLoading] = useState(true)
  const [cast,    setCast]    = useState([])

  useEffect(() => {
    window.scrollTo(0, 0)
    setLoading(true)

    if (!hasTmdbKey()) {
      // Fallback to mock data
      const found = MOCK_MOVIES.find((m) => m.id === Number(id))
      setMovie(found ?? null)
      setSimilar(found ? MOCK_MOVIES.filter((m) => m.genre === found.genre && m.id !== found.id) : [])
      setLoading(false)
      return
    }

    // Fetch detail + similar in parallel
    Promise.all([
      tmdbService.getDetails(id, mediaType),
      tmdbService.getSimilar(id, mediaType),
    ])
      .then(([detail, similarData]) => {
        if (detail) {
          setMovie(adaptTmdbItem(detail))
          const credits = detail.credits ?? detail.aggregate_credits
          setCast(credits?.cast?.slice(0, 10) ?? [])
        }
        setSimilar(adaptTmdbList(similarData ?? []))
      })
      .catch((err) => {
        console.error('[MovieDetail] fetch failed:', err)
        // Try mock fallback
        const found = MOCK_MOVIES.find((m) => m.id === Number(id))
        setMovie(found ?? null)
      })
      .finally(() => setLoading(false))
  }, [id, mediaType])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="w-10 h-10 border-4 border-brand-red border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!movie) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <div className="text-6xl mb-4">🎭</div>
          <h1 className="text-2xl font-bold text-white mb-2">Title Not Found</h1>
          <button onClick={() => navigate('/')} className="btn-primary mt-4">Go Home</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Backdrop Hero */}
      <div className="relative h-[65vh] overflow-hidden">
        {movie.backdrop ? (
          <img src={movie.backdrop} alt={movie.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-zinc-900" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/50 to-black/30" />

        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-6 left-4 md:left-8 mt-12 flex items-center gap-2 text-white bg-black/40 hover:bg-black/60 backdrop-blur-sm px-4 py-2 rounded-full transition text-sm font-medium"
        >
          ← Back
        </button>
      </div>

      {/* Details Section */}
      <div className="relative z-10 -mt-40 max-w-screen-xl mx-auto px-4 md:px-8 pb-16">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Poster */}
          <div className="shrink-0">
            {movie.poster ? (
              <img
                src={movie.poster}
                alt={movie.title}
                className="w-44 md:w-56 rounded-xl shadow-2xl shadow-black border border-white/10"
              />
            ) : (
              <div className="w-44 md:w-56 aspect-[2/3] rounded-xl bg-zinc-800 flex items-center justify-center text-gray-600">
                No image
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1">
            {/* Genre tags */}
            <div className="flex gap-2 flex-wrap mb-3">
              {movie.tags?.map((tag) => (
                <span key={tag} className="badge bg-brand-red/20 text-brand-red border border-brand-red/30">{tag}</span>
              ))}
            </div>

            <h1 className="text-3xl md:text-5xl font-black text-white mb-3">{movie.title}</h1>

            {/* Meta Row */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-300 mb-5">
              {movie.rating > 0 && (
                <>
                  <span className="text-yellow-400 font-semibold">★ {formatRating(movie.rating)}</span>
                  <span className="text-gray-600">|</span>
                </>
              )}
              {movie.year && <><span>{movie.year}</span><span className="text-gray-600">|</span></>}
              <span>{movie.duration}</span>
              <span className="text-gray-600">|</span>
              <span className="text-brand-red font-medium">{movie.genre}</span>
              <span className="text-gray-600">|</span>
              <span className="capitalize">{movie.type === 'tv' ? 'TV Series' : 'Movie'}</span>
            </div>

            <p className="text-gray-300 leading-relaxed text-base md:text-lg max-w-2xl mb-8">
              {movie.description || 'No description available.'}
            </p>

            {/* Actions */}
            <div className="flex flex-wrap gap-4">
              <button className="btn-primary flex items-center gap-2 text-base px-8">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                Watch Now
              </button>
              <button className="btn-secondary flex items-center gap-2 text-base">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add to List
              </button>
            </div>
          </div>
        </div>

        {/* Cast Row */}
        {cast.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-bold text-white mb-4">Cast</h2>
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
              {cast.map((person) => (
                <div key={person.id} className="shrink-0 text-center w-20">
                  {person.profile_path ? (
                    <img
                      src={tmdbImage(person.profile_path, 'profile', 'sm')}
                      alt={person.name}
                      className="w-16 h-16 rounded-full object-cover mx-auto mb-1 border-2 border-white/10"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-zinc-700 mx-auto mb-1 flex items-center justify-center text-gray-500 text-lg">
                      👤
                    </div>
                  )}
                  <p className="text-gray-300 text-xs font-medium leading-tight">{person.name}</p>
                  {person.character && (
                    <p className="text-gray-600 text-xs truncate">{person.character}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Similar Titles */}
        {similar.length > 0 && (
          <div className="mt-14">
            <MovieRow title={`More Like This`} movies={similar} />
          </div>
        )}
      </div>
    </div>
  )
}

