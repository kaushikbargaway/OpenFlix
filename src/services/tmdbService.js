// ─── Config ───────────────────────────────────────────────────────────────────
const BASE_URL = 'https://api.themoviedb.org/3'
const API_KEY  = import.meta.env.VITE_TMDB_API_KEY || ''

/** Returns true when a TMDB API key is present in .env */
export const hasTmdbKey = () => Boolean(API_KEY)

// ─── Image helpers ────────────────────────────────────────────────────────────
const IMG_BASE = 'https://image.tmdb.org/t/p'

/**
 * Build a full TMDB image URL.
 * @param {string|null} path  — e.g. "/abc123.jpg"
 * @param {'poster'|'backdrop'|'profile'} type
 * @param {'sm'|'md'|'lg'|'original'} size
 */
export const tmdbImage = (path, type = 'poster', size = 'md') => {
  if (!path) return null
  const sizeMap = {
    poster:   { sm: 'w185', md: 'w342', lg: 'w500', original: 'original' },
    backdrop: { sm: 'w300', md: 'w780', lg: 'w1280', original: 'original' },
    profile:  { sm: 'w45',  md: 'w185', lg: 'h632',  original: 'original' },
  }
  const w = sizeMap[type]?.[size] ?? 'original'
  return `${IMG_BASE}/${w}${path}`
}

// ─── Core fetcher ─────────────────────────────────────────────────────────────
/**
 * Internal fetch wrapper.
 * Returns null (not throws) when no API key is configured so callers
 * can transparently fall back to mock data.
 */
const request = async (endpoint, params = {}) => {
  if (!API_KEY) return null

  const url = new URL(`${BASE_URL}${endpoint}`)
  url.searchParams.set('api_key', API_KEY)
  url.searchParams.set('language', 'en-US')
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))

  const res = await fetch(url.toString())
  if (!res.ok) {
    throw new Error(`TMDB ${endpoint} → ${res.status} ${res.statusText}`)
  }
  return res.json()
}

// ─── Response normaliser ───────────────────────────────────────────────────────
/**
 * Convert a raw TMDB item (movie or TV) into a consistent shape used
 * throughout the app.
 *
 * Shape:
 *   id, title, poster_path, backdrop_path, overview,
 *   rating, release_date, media_type, genre_ids, genres, popularity
 */
export const normalise = (item) => {
  if (!item) return null
  const isTV = item.media_type === 'tv' || Boolean(item.name)
  return {
    id:            item.id,
    title:         item.title || item.name || 'Untitled',
    original_title: item.original_title || item.original_name || '',
    poster_path:   item.poster_path   || null,
    backdrop_path: item.backdrop_path || null,
    overview:      item.overview      || '',
    rating:        item.vote_average  ?? null,
    vote_count:    item.vote_count    ?? 0,
    release_date:  item.release_date  || item.first_air_date || '',
    media_type:    item.media_type    || (isTV ? 'tv' : 'movie'),
    genre_ids:     item.genre_ids     || [],
    genres:        item.genres        || [],
    popularity:    item.popularity    || 0,
    // Convenience image URLs at common sizes
    posterUrl:   tmdbImage(item.poster_path,   'poster',   'md'),
    backdropUrl: tmdbImage(item.backdrop_path, 'backdrop', 'lg'),
  }
}

/** Normalise a full results page and return the items array */
const normalisePage = (data) =>
  data?.results?.map(normalise).filter(Boolean) ?? []

// ─── API methods ──────────────────────────────────────────────────────────────
export const tmdbService = {
  /**
   * Trending movies + TV this week (mixed).
   * Returns normalised items or null if no API key.
   */
  /**
   * Trending movies only this week.
   */
  getTrendingMovies: async () => {
    const data = await request('/trending/movie/week')
    return data ? normalisePage(data) : null
  },

  /** Popular movies */
  getPopularMovies: async () => {
    const data = await request('/movie/popular')
    return data ? normalisePage(data) : null
  },

  /** Top-rated movies */
  getTopRated: async () => {
    const data = await request('/movie/top_rated')
    return data ? normalisePage(data) : null
  },

  /** Upcoming movies */
  getUpcoming: async () => {
    const data = await request('/movie/upcoming')
    return data ? normalisePage(data) : null
  },

  /** Popular TV shows */
  getPopularTv: async () => {
    const data = await request('/tv/popular')
    return data ? normalisePage(data) : null
  },

  /**
   * Full movie detail by TMDB id.
   * Appends credits and similar movies via append_to_response.
   */
  getMovieDetails: async (id) => {
    const data = await request(`/movie/${id}`, {
      append_to_response: 'credits,similar,videos',
    })
    return data ? normalise(data) : null
  },

  /**
   * Full TV detail by TMDB id.
   */
  getTvDetails: async (id) => {
    const data = await request(`/tv/${id}`, {
      append_to_response: 'credits,similar,videos',
    })
    return data ? normalise(data) : null
  },

  /**
   * Auto-detect movie vs TV and fetch details.
   * media_type: 'movie' | 'tv'
   */
  getDetails: async (id, mediaType = 'movie') => {
    return mediaType === 'tv'
      ? tmdbService.getTvDetails(id)
      : tmdbService.getMovieDetails(id)
  },

  /**
   * Similar titles for a given movie.
   */
  getSimilar: async (id, mediaType = 'movie') => {
    const data = await request(`/${mediaType}/${id}/similar`)
    return data ? normalisePage(data) : null
  },

  /**
   * Multi-search (movies, TV, people).
   * Returns normalised movie/TV items only (filters out persons).
   */
  search: async (query, page = 1) => {
    const data = await request('/search/multi', { query, page })
    if (!data) return null
    const items = data.results
      .filter((r) => r.media_type === 'movie' || r.media_type === 'tv')
      .map(normalise)
      .filter(Boolean)
    return { items, totalResults: data.total_results, totalPages: data.total_pages }
  },

  /**
   * Discover movies filtered by genre.
   */
  discoverByGenre: async (genreId, page = 1) => {
    const data = await request('/discover/movie', { with_genres: genreId, page })
    return data ? normalisePage(data) : null
  },

  /**
   * Fetch the TMDB genre list for movies.
   */
  getMovieGenres: async () => {
    const data = await request('/genre/movie/list')
    return data?.genres ?? null
  },
}

export default tmdbService

