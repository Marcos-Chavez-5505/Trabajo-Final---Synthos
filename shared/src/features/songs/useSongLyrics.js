import { useEffect, useState } from 'react'
import { getSongLyrics } from '../../services/songsService.js'

export default function useSongLyrics(songId, { enabled = true } = {}) {
  const requestKey = enabled && songId != null ? String(songId) : null

  const [response, setResponse] = useState({ key: null, lyrics: null, error: null })

  useEffect(() => {
    if (!requestKey) return undefined

    const controller = new AbortController()
    let active = true

    getSongLyrics(requestKey, { signal: controller.signal })
      .then((lyrics) => {
        if (active) setResponse({ key: requestKey, lyrics, error: null })
      })
      .catch((cause) => {
        if (!active) return

        const error = cause?.status === 404 ? null : cause?.message ?? 'Error'
        setResponse({ key: requestKey, lyrics: null, error })
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [requestKey])

  const isCurrent = Boolean(requestKey) && response.key === requestKey

  return {
    lyrics: isCurrent ? response.lyrics : null,
    loading: Boolean(requestKey) && !isCurrent,
    error: isCurrent ? response.error : null,
  }
}
