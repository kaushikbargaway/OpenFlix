import { useNavigate } from 'react-router-dom'
import { formatRating, truncate } from '../utils/helpers'

export default function MovieCard({ movie }) {
  const navigate = useNavigate()

  const goToDetail = () =>
    navigate(`/movie/${movie.id}`, { state: { mediaType: movie.type ?? 'movie' } })

  return (
    <div
      className="card shrink-0 w-44 md:w-52"
      onClick={goToDetail}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && goToDetail()}
    >
      {/* Poster Image */}
      <div className="relative overflow-hidden aspect-[2/3]">
        {movie.poster ? (
          <img
            src={movie.poster}
            alt={movie.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-zinc-800 flex items-center justify-center text-gray-600 text-3xl">🎬</div>
        )}
        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
          <p className="text-white text-xs leading-snug">{truncate(movie.description, 80)}</p>
          <button className="mt-2 bg-brand-red text-white text-xs font-semibold py-1.5 rounded flex items-center justify-center gap-1">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            Play
          </button>
        </div>
      </div>

      {/* Card Footer */}
      <div className="p-3">
        <h3 className="text-white font-semibold text-sm truncate">{movie.title}</h3>
        <div className="flex items-center justify-between mt-1">
          <span className="text-yellow-400 text-xs font-medium">★ {formatRating(movie.rating)}</span>
          <span className="text-gray-500 text-xs">{movie.year}</span>
        </div>
        <span className="text-brand-red text-xs font-medium mt-0.5 block">{movie.genre}</span>
      </div>
    </div>
  )
}
