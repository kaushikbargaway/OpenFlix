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

// ─── Static curated anime fallback ───────────────────────────────────────────
// Officially free anime episodes / series available on YouTube
export const STATIC_FREE_ANIME = [
  {
    id: 'anime-AV97zsyd7QI',
    youtubeId: 'AV97zsyd7QI',
    title: 'Naruto — Episode 1',
    description: 'The story of Naruto Uzumaki, a young ninja who dreams of becoming the strongest ninja and the leader of his village.',
    thumbnail: 'https://img.youtube.com/vi/AV97zsyd7QI/hqdefault.jpg',
    year: 2002,
    genre: 'Action / Adventure',
    duration: '24 min',
    rating: 8.4,
    channel: 'Crunchyroll',
  },
  {
    id: 'anime-mgRreGHBR60',
    youtubeId: 'mgRreGHBR60',
    title: 'Bleach — Episode 1',
    description: 'Ichigo Kurosaki is a teenager who can see ghosts. His life changes when he meets Rukia, a Soul Reaper who gives him her powers.',
    thumbnail: 'https://img.youtube.com/vi/mgRreGHBR60/hqdefault.jpg',
    year: 2004,
    genre: 'Action / Supernatural',
    duration: '24 min',
    rating: 8.2,
    channel: 'Crunchyroll',
  },
  {
    id: 'anime-QczGoCmX-pI',
    youtubeId: 'QczGoCmX-pI',
    title: 'One Piece — Episode 1',
    description: 'Monkey D. Luffy sets sail to become the King of the Pirates, gathering a crew of diverse companions along the way.',
    thumbnail: 'https://img.youtube.com/vi/QczGoCmX-pI/hqdefault.jpg',
    year: 1999,
    genre: 'Adventure / Comedy',
    duration: '24 min',
    rating: 8.9,
    channel: 'Crunchyroll',
  },
  {
    id: 'anime-dDMvOtCfQsI',
    youtubeId: 'dDMvOtCfQsI',
    title: 'Fairy Tail — Episode 1',
    description: 'Lucy Heartfilia joins the most famous guild in the land — Fairy Tail — and begins her adventures with fire wizard Natsu Dragneel.',
    thumbnail: 'https://img.youtube.com/vi/dDMvOtCfQsI/hqdefault.jpg',
    year: 2009,
    genre: 'Fantasy / Action',
    duration: '24 min',
    rating: 8.0,
    channel: 'Funimation',
  },
  {
    id: 'anime-zqF7hnAk01I',
    youtubeId: 'zqF7hnAk01I',
    title: 'Dragon Ball — Episode 1',
    description: 'Young Goku and Bulma team up to search for the seven Dragon Balls, which can grant any wish to those who gather them all.',
    thumbnail: 'https://img.youtube.com/vi/zqF7hnAk01I/hqdefault.jpg',
    year: 1986,
    genre: 'Adventure / Comedy',
    duration: '24 min',
    rating: 8.6,
    channel: 'Toei Animation',
  },
  {
    id: 'anime-O-Ql2nFOBLk',
    youtubeId: 'O-Ql2nFOBLk',
    title: 'Hunter x Hunter — Episode 1',
    description: 'Gon Freecss discovers his father, Ging, is one of the world\'s greatest Hunters, and sets out to find him.',
    thumbnail: 'https://img.youtube.com/vi/O-Ql2nFOBLk/hqdefault.jpg',
    year: 2011,
    genre: 'Action / Adventure',
    duration: '24 min',
    rating: 9.0,
    channel: 'Crunchyroll',
  },
  {
    id: 'anime-4tmqyJlcJtM',
    youtubeId: '4tmqyJlcJtM',
    title: 'Sword Art Online — Episode 1',
    description: 'Ten thousand players are trapped inside a virtual reality MMORPG and can only escape by reaching the 100th floor of Aincrad.',
    thumbnail: 'https://img.youtube.com/vi/4tmqyJlcJtM/hqdefault.jpg',
    year: 2012,
    genre: 'Action / Fantasy',
    duration: '24 min',
    rating: 7.7,
    channel: 'Crunchyroll',
  },
  {
    id: 'anime-VRZVujfVab0',
    youtubeId: 'VRZVujfVab0',
    title: 'Black Clover — Episode 1',
    description: 'Asta and Yuno grow up together with a dream of becoming the Wizard King — despite Asta having no magic power at all.',
    thumbnail: 'https://img.youtube.com/vi/VRZVujfVab0/hqdefault.jpg',
    year: 2017,
    genre: 'Action / Magic',
    duration: '24 min',
    rating: 8.0,
    channel: 'Crunchyroll',
  },
  {
    id: 'anime-7oHB7LYRBHM',
    youtubeId: '7oHB7LYRBHM',
    title: 'Fullmetal Alchemist — Episode 1',
    description: 'Two brothers use alchemy in a forbidden attempt to resurrect their mother, paying a terrible price for breaking the law of equivalent exchange.',
    thumbnail: 'https://img.youtube.com/vi/7oHB7LYRBHM/hqdefault.jpg',
    year: 2003,
    genre: 'Adventure / Drama',
    duration: '24 min',
    rating: 8.6,
    channel: 'Funimation',
  },
  {
    id: 'anime-mDHKsaLDhyI',
    youtubeId: 'mDHKsaLDhyI',
    title: 'Demon Slayer — Episode 1',
    description: 'Tanjiro Kamado embarks on a perilous journey after his family is slaughtered by demons and his sister Nezuko is transformed into one.',
    thumbnail: 'https://img.youtube.com/vi/mDHKsaLDhyI/hqdefault.jpg',
    year: 2019,
    genre: 'Action / Dark Fantasy',
    duration: '24 min',
    rating: 9.0,
    channel: 'Crunchyroll',
  },
  {
    id: 'anime-EP0GEIdudX8',
    youtubeId: 'EP0GEIdudX8',
    title: 'My Hero Academia — Episode 1',
    description: 'In a world where most people have superpowers called "Quirks", Izuku Midoriya is born powerless yet dreams of becoming a hero.',
    thumbnail: 'https://img.youtube.com/vi/EP0GEIdudX8/hqdefault.jpg',
    year: 2016,
    genre: 'Superhero / Action',
    duration: '24 min',
    rating: 8.5,
    channel: 'Crunchyroll',
  },
  {
    id: 'anime-hgcHNv2bgcQ',
    youtubeId: 'hgcHNv2bgcQ',
    title: 'Boruto — Episode 1',
    description: 'Boruto Uzumaki, son of Naruto, begins his ninja journey in a new era where technology meets the world of shinobi.',
    thumbnail: 'https://img.youtube.com/vi/hgcHNv2bgcQ/hqdefault.jpg',
    year: 2017,
    genre: 'Action / Adventure',
    duration: '24 min',
    rating: 6.3,
    channel: 'Crunchyroll',
  },
]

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
   * Search YouTube for free anime episodes/movies using multiple targeted queries,
   * de-duplicate by videoId, and return combined results.
   */
  getFreeAnime: async (maxPerQuery = 15) => {
    // Run targeted searches in parallel to get a rich, varied list
    const queries = [
      { q: '"full episode" anime official', videoDuration: 'medium', type: 'video', videoEmbeddable: 'true' },
      { q: '"episode 1" anime dub sub official', videoDuration: 'medium', type: 'video', videoEmbeddable: 'true' },
      { q: '"full movie" anime free watch', videoDuration: 'long', type: 'video', videoEmbeddable: 'true' },
    ]

    const results = await Promise.allSettled(
      queries.map((params) =>
        request('/search', { part: 'snippet', maxResults: maxPerQuery, ...params })
      )
    )

    const seen = new Set()
    const anime = []
    
    // Filter out common non-show content like AMVs, reviews, reactions, trailers, etc.
    const excludePatterns = /amv|review|reaction|trailer|teaser|clip|opening|ending|\bop\b|\bed\b|vtuber|gameplay|music video|cover\b/i

    for (const result of results) {
      if (result.status !== 'fulfilled' || !result.value?.items) continue
      for (const item of result.value.items) {
        const videoId = item.id?.videoId
        if (!videoId || seen.has(videoId)) continue
        
        const title = item.snippet?.title || ''
        if (excludePatterns.test(title)) continue
        
        seen.add(videoId)
        const normalised = normaliseSearchItem(item)
        if (normalised) {
          normalised.genre = 'Free Anime'
          anime.push(normalised)
        }
      }
    }

    return anime.length > 0 ? anime : null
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
