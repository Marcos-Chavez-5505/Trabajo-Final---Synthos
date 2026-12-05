import { useEffect, useState } from 'react'
import { getUserById, listFollowers, listFollowing } from '../../services/usersService.js'
import { mapApiError } from '../../utils/mapError.js'

/**
 * Estado de la lista de seguidores/seguidos.
 *
 * `personId` y `relation` vienen del componente (router + sesión).
 */
const EMPTY_RESULTS = { items: [], total: 0, page: 1, pageSize: 1, totalPages: 1 }

export default function useFollowList(personId, relation, page = 1) {
  const requestKey = `${personId ?? 'anon'}::${relation}::${page}`
  const [response, setResponse] = useState({ key: null, data: null, error: null })
  const [personResult, setPersonResult] = useState({ id: null, person: null })

  useEffect(() => {
    if (!personId) return undefined

    let active = true

    const request =
      relation === 'seguidores' ? listFollowers(personId, page) : listFollowing(personId, page)

    request
      .then((data) => {
        if (active) setResponse({ key: requestKey, data, error: null })
      })
      .catch((cause) => {
        if (active) setResponse({ key: requestKey, data: null, error: mapApiError(cause) })
      })

    return () => {
      active = false
    }
  }, [personId, relation, page, requestKey])

  useEffect(() => {
    if (!personId) return undefined

    const controller = new AbortController()
    let active = true

    getUserById(personId, { signal: controller.signal })
      .then((found) => {
        if (active) setPersonResult({ id: personId, person: found })
      })
      .catch((error) => {
        if (!active || error.name === 'AbortError') return
        setPersonResult({ id: personId, person: null })
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [personId])

  const isCurrent = response.key === requestKey
  const results = isCurrent ? (response.data ?? EMPTY_RESULTS) : EMPTY_RESULTS
  const person = personResult.id === personId ? personResult.person : null

  return { isCurrent, people: results.items, results, person, error: response.error }
}