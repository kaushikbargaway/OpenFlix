import { useNavigate } from 'react-router-dom'
import { truncate, formatRating } from '../utils/helpers'

export default function HeroCard({ movie }) {
  const navigate = useNavigate()

  if (!movie) return null

  const goToDetail = () =>
    navigate(`/movie/${movie.id}`, { state: { mediaType: movie.type ?? 'movie' } })

  // Prefer backdrop; fall back to poster; then show a gradient placeholder
  const bgImage = movie.backdrop || movie.poster

  return (
    <div className="relative w-full h-[85vh] min-h-[500px] flex items-end overflow-hidden pb-24 md:pb-32">
      {/* Backdrop / fallback */}
      <div className="absolute inset-0 bg-zinc-900">
        {bgImage && (
          <img
            src={bgImage}
            alt={movie.title}
            className="w-full h-full object-cover object-center"
            loading="eager"
          />
        )}
        {/* Gradient overlays - tailored for text readability on the left */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#141414]/90 via-[#141414]/40 to-transparent w-full md:w-[70%]" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-screen-xl mx-auto px-4 md:px-12 w-full">
        <div className="max-w-xl md:max-w-2xl">
          {/* Title - Netflix style (often very large, distinct font) */}
          <h1 className="text-5xl md:text-7xl font-black text-white mb-4 leading-tight text-shadow">
            {movie.title}
          </h1>

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-5 text-sm md:text-base text-gray-300 font-medium text-shadow">
            {movie.rating > 0 && (
              <span className="text-green-500 font-bold">
                {Math.round(movie.rating * 10)}% Match
              </span>
            )}
            {movie.year && (
              <span>{movie.year}</span>
            )}
            {movie.duration && (
              <span className="border border-gray-500 px-1 text-xs text-gray-300">
                {movie.duration}
              </span>
            )}
             {movie.genre && (
              <span>{movie.genre}</span>
            )}
          </div>

          {/* Overview */}
          {movie.description && (
            <p className="text-white text-base md:text-lg leading-snug md:leading-relaxed mb-8 max-w-xl text-shadow font-medium">
              {truncate(movie.description, 200)}
            </p>
          )}

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 md:gap-4 flex-wrap">
            <button
              onClick={goToDetail}
              className="btn-primary w-full sm:w-auto text-lg md:text-xl px-6 md:px-8 py-2 md:py-3"
            >
              <svg className="w-6 h-6 md:w-8 md:h-8" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
              Play
            </button>
            <button
              onClick={goToDetail}
              className="btn-secondary w-full sm:w-auto text-lg md:text-xl px-6 md:px-8 py-2 md:py-3"
            >
              <svg className="w-6 h-6 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              More Info
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

