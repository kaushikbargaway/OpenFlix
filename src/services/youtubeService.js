// ─── Config ───────────────────────────────────────────────────────────────────
const YT_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY || ''
const BASE_URL   = 'https://www.googleapis.com/youtube/v3'

export const hasYoutubeKey = () => Boolean(YT_API_KEY)

// ─── Static curated fallback ──────────────────────────────────────────────────
// A hand-picked sample of well-known movies officially free on YouTube
export const STATIC_FREE_MOVIES = [
  {
    id: 'yt-uHgt8giw1LY',
    youtubeId: 'uHgt8giw1LY',
    title: 'Tears of Steel',
    description: 'A sci-fi short film by the Blender Foundation, set in a dystopian future where robots and humans battle for control of Amsterdam.',
    thumbnail: 'https://img.youtube.com/vi/uHgt8giw1LY/hqdefault.jpg',
    year: 2012,
    genre: 'Sci-Fi',
    duration: '13 min',
    rating: 6.8,
    channel: 'Blender Foundation',
  },
  {
    id: 'yt-aqz-KE-bpKQ',
    youtubeId: 'aqz-KE-bpKQ',
    title: 'Big Buck Bunny',
    description: 'A large and loveable rabbit deals with three tiny bullies — a classic open-source animated short.',
    thumbnail: 'https://img.youtube.com/vi/aqz-KE-bpKQ/hqdefault.jpg',
    year: 2008,
    genre: 'Animation',
    duration: '10 min',
    rating: 7.5,
    channel: 'Blender Foundation',
  },
  {
    id: 'yt-hn4rCZ_TvKk',
    youtubeId: 'hn4rCZ_TvKk',
    title: 'Cosmic Dawn',
    description: 'A woman searches for the truth about her mother\'s disappearance and discovers an alien cult may hold the answers.',
    thumbnail: 'https://img.youtube.com/vi/hn4rCZ_TvKk/hqdefault.jpg',
    year: 2022,
    genre: 'Sci-Fi / Thriller',
    duration: '98 min',
    rating: 5.4,
    channel: 'YouTube Movies',
  },
  {
    id: 'yt-FtEJP-0AzX0',
    youtubeId: 'FtEJP-0AzX0',
    title: 'Retrograde',
    description: 'A documentary following American Special Forces and Afghan commandos on their final mission as the U.S. withdraws from Afghanistan.',
    thumbnail: 'https://img.youtube.com/vi/FtEJP-0AzX0/hqdefault.jpg',
    year: 2022,
    genre: 'Documentary',
    duration: '94 min',
    rating: 7.2,
    channel: 'National Geographic',
  },
  {
    id: 'yt-ixIoIFNd8bI',
    youtubeId: 'ixIoIFNd8bI',
    title: 'Sintel',
    description: 'A girl searches for her lost dragon companion in this stunning Blender Institute fantasy short film.',
    thumbnail: 'https://img.youtube.com/vi/ixIoIFNd8bI/hqdefault.jpg',
    year: 2010,
    genre: 'Fantasy / Animation',
    duration: '15 min',
    rating: 7.8,
    channel: 'Blender Foundation',
  },
  {
    id: 'yt-8GHPGu9_gCQ',
    youtubeId: '8GHPGu9_gCQ',
    title: 'Cosmos Laundromat',
    description: 'A man on a desolate island meets a mysterious figure who offers him infinite possibilities — a Blender Foundation epic.',
    thumbnail: 'https://img.youtube.com/vi/8GHPGu9_gCQ/hqdefault.jpg',
    year: 2015,
    genre: 'Sci-Fi / Animation',
    duration: '13 min',
    rating: 7.0,
    channel: 'Blender Foundation',
  },
  {
    id: 'yt-_fNp37zFn9Q',
    youtubeId: '_fNp37zFn9Q',
    title: 'Elephant',
    description: 'Gus Van Sant\'s Palme d\'Or-winning film depicting an ordinary day at a high school that culminates in a shocking act of violence.',
    thumbnail: 'https://img.youtube.com/vi/_fNp37zFn9Q/hqdefault.jpg',
    year: 2003,
    genre: 'Drama',
    duration: '81 min',
    rating: 7.1,
    channel: 'YouTube Movies',
  },
  {
    id: 'yt-kPxOPpFbqko',
    youtubeId: 'kPxOPpFbqko',
    title: 'The Battle of Midway',
    description: 'John Ford\'s Oscar-winning documentary short about the WWII Battle of Midway, filmed under fire.',
    thumbnail: 'https://img.youtube.com/vi/kPxOPpFbqko/hqdefault.jpg',
    year: 1942,
    genre: 'Documentary / War',
    duration: '18 min',
    rating: 7.3,
    channel: 'Public Domain',
  },
]

// ─── Core fetcher ─────────────────────────────────────────────────────────────
const request = async (endpoint, params = {}) => {
  if (!YT_API_KEY) return null

  const url = new URL(`${BASE_URL}${endpoint}`)
  url.searchParams.set('key', YT_API_KEY)
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))

  const res = await fetch(url.toString())
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}))
    throw new Error(`YouTube API ${endpoint} → ${res.status}: ${errBody?.error?.message ?? res.statusText}`)
  }
  return res.json()
}

// ─── Normalise search result → app shape ─────────────────────────────────────
const normaliseSearchItem = (item) => {
  const videoId = item.id?.videoId
  if (!videoId) return null
  const s = item.snippet
  return {
    id:          `yt-${videoId}`,
    youtubeId:   videoId,
    title:       s.title || 'Untitled',
    description: s.description || '',
    thumbnail:
      s.thumbnails?.high?.url ||
      s.thumbnails?.medium?.url ||
      `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    year:    s.publishedAt ? new Date(s.publishedAt).getFullYear() : '',
    genre:   'Free Movie',
    duration: 'Full Movie',
    rating:  null,
    channel: s.channelTitle || '',
  }
}

// ─── Public API ──────────────────────────────────────────────────────────────
export const youtubeService = {
  /**
   * Search YouTube for free full movies using multiple targeted queries,
   * de-duplicate by videoId, and return combined results.
   */
  getFreeMovies: async (maxPerQuery = 15) => {
    // Run targeted searches in parallel to get a rich, varied list
    const queries = [
      { q: 'free full movie official', videoDuration: 'long', type: 'video', videoEmbeddable: 'true' },
      { q: 'full movie ad supported free watch', videoDuration: 'long', type: 'video', videoEmbeddable: 'true' },
      { q: 'classic film full movie public domain', videoDuration: 'long', type: 'video', videoEmbeddable: 'true' },
    ]

    const results = await Promise.allSettled(
      queries.map((params) =>
        request('/search', { part: 'snippet', maxResults: maxPerQuery, ...params })
      )
    )

    const seen = new Set()
    const movies = []

    for (const result of results) {
      if (result.status !== 'fulfilled' || !result.value?.items) continue
      for (const item of result.value.items) {
        const videoId = item.id?.videoId
        if (!videoId || seen.has(videoId)) continue
        seen.add(videoId)
        const normalised = normaliseSearchItem(item)
        if (normalised) movies.push(normalised)
      }
    }

    return movies.length > 0 ? movies : null
  },

  /**
   * Search YouTube for a specific query.
   */
  searchMovies: async (query) => {
    const data = await request('/search', {
      part:          'snippet',
      q:             `${query} full movie free`,
      type:          'video',
      videoDuration: 'long',
      maxResults:    20,
    })
    if (!data) return null
    return data.items?.map(normaliseSearchItem).filter(Boolean) ?? []
  },
}

export default youtubeService
