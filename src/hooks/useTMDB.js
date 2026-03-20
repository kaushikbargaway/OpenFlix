import { useState, useEffect } from 'react'

/**
 * Convenience hook for any async TMDB service call.
 *
 * Usage:
 *   const { data, loading, error } = useTMDB(() => tmdbService.getTrending())
 *
 * @param {() => Promise<any>} fetcher  — a function that returns a promise
 * @param {any[]} deps                  — re-trigger when these change
 */
export function useTMDB(fetcher, deps = []) {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    fetcher()
      .then((result) => {
        if (!cancelled) {
          setData(result)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('[useTMDB]', err)
          setError(err.message ?? 'An error occurred')
          setLoading(false)
        }
      })

    return () => { cancelled = true }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { data, loading, error }
}

export default useTMDB
