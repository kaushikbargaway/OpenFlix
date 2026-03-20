import { tmdbImage } from '../services/tmdbService'

/**
 * Convert a normalised TMDB item into the internal app shape used by
 * HeroCard, MovieCard, MovieRow, and all page components.
 *
 * Both TMDB movie and TMDB TV items are handled.
 * The output shape exactly matches what mockData provides so components
 * work identically whether data comes from TMDB or the mock.
 *
 * @param {object} item  — normalised item from tmdbService (has .posterUrl, .backdropUrl, etc.)
 * @returns {object}
 */
export function adaptTmdbItem(item) {
  if (!item) return null

  const isTV = item.media_type === 'tv'
  const year  = item.release_date
    ? new Date(item.release_date).getFullYear()
    : ''

  return {
    // Core identity
    id:          item.id,
    title:       item.title,
    type:        isTV ? 'tv' : 'movie',

    // Images — use TMDB CDN URLs; both sizes pre-built by the normaliser
    poster:      item.posterUrl   ?? tmdbImage(item.poster_path,   'poster',   'md'),
    backdrop:    item.backdropUrl ?? tmdbImage(item.backdrop_path, 'backdrop', 'lg'),

    // Metadata
    genre:       item.genres?.[0]?.name
                 ?? (item.genre_ids?.length ? String(item.genre_ids[0]) : 'Unknown'),
    year,
    rating:      typeof item.rating === 'number' ? item.rating : 0,
    duration:    isTV ? 'TV Series' : 'Movie',
    description: item.overview ?? '',

    // Genre pills shown in HeroCard / MovieDetail
    tags:        item.genres?.slice(0, 3).map((g) => g.name) ?? [],
  }
}

/**
 * Adapt an array of normalised TMDB items, filtering nulls.
 * @param {object[]} items
 * @returns {object[]}
 */
export function adaptTmdbList(items) {
  if (!Array.isArray(items)) return []
  return items.map(adaptTmdbItem).filter(Boolean)
}
