import { useEffect, useState } from 'react'
import HeroCard from '../components/HeroCard'
import MovieRow from '../components/MovieRow'
import tmdbService, { hasTmdbKey } from '../services/tmdbService'
import { adaptTmdbList } from '../utils/tmdbAdapter'
import { FEATURED, TRENDING, POPULAR_MOVIES, POPULAR_TV } from '../utils/mockData'

export default function Home() {
  const [trending,  setTrending]  = useState(null)
  const [movies,    setMovies]    = useState(null)
  const [tv,        setTV]        = useState(null)
  const [featured,  setFeatured]  = useState(null)
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    if (!hasTmdbKey()) {
      // No API key — use mock data immediately
      setTrending(TRENDING)
      setMovies(POPULAR_MOVIES)
      setTV(POPULAR_TV)
      setFeatured(FEATURED)
      setLoading(false)
      return
    }

    // Fetch all rows in parallel
    Promise.all([
      tmdbService.getTrendingMovies(),
      tmdbService.getPopularMovies(),
      tmdbService.getPopularTv(),
    ])
      .then(([trendingData, movieData, tvData]) => {
        const adaptedTrending = adaptTmdbList(trendingData ?? [])
        const adaptedMovies   = adaptTmdbList(movieData   ?? [])
        const adaptedTV       = adaptTmdbList(tvData      ?? [])

        setTrending(adaptedTrending)
        setMovies(adaptedMovies)
        setTV(adaptedTV)

        // Pick first trending item with a backdrop as the hero
        const hero = adaptedTrending.find((m) => m.backdrop) ?? adaptedTrending[0] ?? FEATURED
        setFeatured(hero)
      })
      .catch((err) => {
        console.error('[Home] TMDB fetch failed, using mock data:', err)
        setTrending(TRENDING)
        setMovies(POPULAR_MOVIES)
        setTV(POPULAR_TV)
        setFeatured(FEATURED)
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-brand-red border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="relative">
      {/* Hero Section */}
      <HeroCard movie={featured ?? FEATURED} />

      {/* Content Rows */}
      <div className="relative z-10 -mt-16 pb-16 space-y-2">
        {trending?.length  > 0 && <MovieRow title="🔥 Trending Now"    movies={trending} />}
        {movies?.length    > 0 && <MovieRow title="🎬 Popular Movies"  movies={movies} />}
        {tv?.length        > 0 && <MovieRow title="📺 Top TV Shows"    movies={tv} />}
      </div>
    </div>
  )
}

