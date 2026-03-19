import { useNavigate } from 'react-router-dom'
import { truncate, formatRating } from '../utils/helpers'

export default function HeroCard({ movie }) {
  const navigate = useNavigate()

  if (!movie) return null

  return (
    <div className="relative w-full h-[85vh] min-h-[500px] flex items-end overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0">
        <img
          src={movie.backdrop}
          alt={movie.title}
          className="w-full h-full object-cover object-center"
        />
        {/* Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-dark/80 via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-screen-xl mx-auto px-4 md:px-8 pb-16 w-full">
        <div className="max-w-2xl">
          {/* Tags */}
          <div className="flex items-center gap-2 mb-3">
            {movie.tags?.map((tag) => (
              <span key={tag} className="badge bg-brand-red/20 text-brand-red border border-brand-red/30">
                {tag}
              </span>
            ))}
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-6xl font-black text-white mb-4 text-shadow leading-tight">
            {movie.title}
          </h1>

          {/* Meta */}
          <div className="flex items-center gap-4 mb-5 text-sm text-gray-300">
            <span className="flex items-center gap-1 text-yellow-400 font-semibold">
              ★ {formatRating(movie.rating)}
            </span>
            <span className="text-gray-500">|</span>
            <span>{movie.year}</span>
            <span className="text-gray-500">|</span>
            <span>{movie.duration}</span>
            <span className="text-gray-500">|</span>
            <span>{movie.genre}</span>
          </div>

          {/* Description */}
          <p className="text-gray-300 text-base md:text-lg leading-relaxed mb-8 max-w-xl text-shadow">
            {truncate(movie.description, 200)}
          </p>

          {/* Actions */}
          <div className="flex items-center gap-4 flex-wrap">
            <button
              onClick={() => navigate(`/movie/${movie.id}`)}
              className="btn-primary flex items-center gap-2 text-base px-8"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
              Watch Now
            </button>
            <button
              onClick={() => navigate(`/movie/${movie.id}`)}
              className="btn-secondary flex items-center gap-2 text-base"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              More Info
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
