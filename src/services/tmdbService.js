// Base TMDB config — swap VITE_TMDB_API_KEY in .env to enable live data
const BASE_URL = 'https://api.themoviedb.org/3'
const API_KEY = import.meta.env.VITE_TMDB_API_KEY || ''
export const IMG_BASE = 'https://image.tmdb.org/t/p'

const request = async (endpoint) => {
  if (!API_KEY) return null
  const res = await fetch(`${BASE_URL}${endpoint}?api_key=${API_KEY}`)
  if (!res.ok) throw new Error(`TMDB request failed: ${res.status}`)
  return res.json()
}

export const tmdbService = {
  getTrending: () => request('/trending/all/week'),
  getPopularMovies: () => request('/movie/popular'),
  getTopRated: () => request('/movie/top_rated'),
  getUpcoming: () => request('/movie/upcoming'),
  getPopularTv: () => request('/tv/popular'),
  getMovieDetails: (id) => request(`/movie/${id}`),
  getTvDetails: (id) => request(`/tv/${id}`),
  search: (query) => request(`/search/multi&query=${encodeURIComponent(query)}`),
}

export default tmdbService
