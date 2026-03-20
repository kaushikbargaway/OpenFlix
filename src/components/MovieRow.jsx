import { useRef } from 'react'
import MovieCard from './MovieCard'

export default function MovieRow({ title, movies }) {
  const rowRef = useRef(null)

  const scroll = (dir) => {
    if (!rowRef.current) return
    rowRef.current.scrollBy({ left: dir * 300, behavior: 'smooth' })
  }

  if (!movies || movies.length === 0) return null

  return (
    <div className="mb-10">
      <h2 className="section-title px-4 md:px-8">{title}</h2>
      <div className="relative group">
        {/* Left Arrow */}
        <button
          onClick={() => scroll(-1)}
          className="absolute left-1 top-1/2 -translate-y-1/2 z-10 bg-black/70 hover:bg-black/90 text-white rounded-full w-9 h-9 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
          aria-label="Scroll left"
        >
          &#8249;
        </button>
        {/* Right Arrow */}
        <button
          onClick={() => scroll(1)}
          className="absolute right-1 top-1/2 -translate-y-1/2 z-10 bg-black/70 hover:bg-black/90 text-white rounded-full w-9 h-9 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
          aria-label="Scroll right"
        >
          &#8250;
        </button>
        {/* Scrollable Row */}
        <div
          ref={rowRef}
          className="flex gap-3 overflow-x-auto scrollbar-hide px-4 md:px-8 pb-2"
        >
          {movies.map((movie) => (
            <MovieCard key={`${movie.type ?? 'item'}-${movie.id}`} movie={movie} />
          ))}

        </div>
      </div>
    </div>
  )
}
