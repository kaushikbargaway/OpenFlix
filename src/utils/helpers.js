/**
 * Truncate a string to a max length with ellipsis
 */
export const truncate = (str, max = 150) =>
  str && str.length > max ? str.substring(0, max) + '…' : str

/**
 * Format a date string to a readable format
 */
export const formatDate = (dateStr) => {
  if (!dateStr) return 'Unknown'
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

/**
 * Format vote average to a percentage out of 10
 */
export const formatRating = (vote) =>
  vote ? vote.toFixed(1) : 'N/A'

/**
 * Get genre label colour mapping
 */
export const genreColor = (genreId) => {
  const map = {
    28: 'bg-red-700',       // Action
    12: 'bg-yellow-600',    // Adventure
    16: 'bg-blue-600',      // Animation
    35: 'bg-yellow-500',    // Comedy
    80: 'bg-purple-700',    // Crime
    99: 'bg-green-700',     // Documentary
    18: 'bg-pink-700',      // Drama
    10751: 'bg-teal-600',   // Family
    14: 'bg-indigo-700',    // Fantasy
    36: 'bg-orange-700',    // History
    27: 'bg-gray-700',      // Horror
    10402: 'bg-blue-500',   // Music
    9648: 'bg-violet-700',  // Mystery
    10749: 'bg-rose-600',   // Romance
    878: 'bg-cyan-700',     // Science Fiction
    53: 'bg-amber-700',     // Thriller
    10752: 'bg-stone-700',  // War
    37: 'bg-lime-700',      // Western
  }
  return map[genreId] || 'bg-zinc-700'
}
