import HeroCard from '../components/HeroCard'
import MovieRow from '../components/MovieRow'
import { FEATURED, TRENDING, POPULAR_MOVIES, POPULAR_TV } from '../utils/mockData'

export default function Home() {
  return (
    <div className="relative">
      {/* Hero Section */}
      <HeroCard movie={FEATURED} />

      {/* Content Rows */}
      <div className="relative z-10 -mt-16 pb-16 space-y-2">
        <MovieRow title="🔥 Trending Now" movies={TRENDING} />
        <MovieRow title="🎬 Popular Movies" movies={POPULAR_MOVIES} />
        <MovieRow title="📺 Top TV Shows" movies={POPULAR_TV} />
      </div>
    </div>
  )
}
