import { useEffect, useState } from 'react'
import useDebounce from '../../hooks/useDebounce.js'
import { DEFAULT_PEOPLE_SEARCH_FILTER, searchUsers } from '../../services/usersService.js'
import { mapApiError } from '../../utils/mapError.js'

const EMPTY_RESULTS = { items: [], total: 0, page: 1, pageSize: 1, totalPages: 1 }

export default function useSearchPeople(query, page, pageSize, filter = DEFAULT_PEOPLE_SEARCH_FILTER) {
  const debouncedQuery = useDebounce(query, 300)
  const [attempt, setAttempt] = useState(0)
  const requestKey = `${debouncedQuery}::${page}::${pageSize}::${filter}::${attempt}`
  const [response, setResponse] = useState({ key: null, data: null, error: null })

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    searchUsers(debouncedQuery, page, pageSize, { signal: controller.signal, filter })
      .then((data) => {
        if (!active) return
        setResponse({ key: requestKey, data, error: null })
      })
      .catch((cause) => {
        if (!active) return
        setResponse({ key: requestKey, data: null, error: mapApiError(cause) })
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [debouncedQuery, page, pageSize, filter, requestKey])

  const isCurrent = response.key === requestKey
  const isLoading = !isCurrent
  const error = isCurrent ? response.error : null
  const results = isCurrent ? (response.data ?? EMPTY_RESULTS) : EMPTY_RESULTS

  const retry = () => setAttempt((current) => current + 1)

  return { debouncedQuery, isCurrent, isLoading, error, results, retry }
}
