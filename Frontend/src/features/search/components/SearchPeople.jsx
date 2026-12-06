import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { buildPageRange, useSearchPeople } from '@synthos/shared'
import { toastMessages } from '@/lib/toastMessages.js'
import SearchPersonRow from './SearchPersonRow.jsx'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'

const PEOPLE_PAGE_SIZE = 12

export default function SearchPeople() {
  const [searchParams, setSearchParams] = useSearchParams()

  const query = searchParams.get('q') ?? ''
  const page = Math.max(Number(searchParams.get('page')) || 1, 1)
  const filtro = searchParams.get('filtro')
  const peopleFilter = filtro === 'genre' ? 'genre' : 'username'

  const { isLoading, error, results, retry } = useSearchPeople(query, page, PEOPLE_PAGE_SIZE, peopleFilter)

  const [settled, setSettled] = useState(null)
  if (!isLoading && !error && settled?.results !== results) {
    setSettled({ results, filter: peopleFilter })
  }
  const showStale = isLoading && settled !== null
  const shown = showStale ? settled.results : results
  const shownFilter = showStale ? settled.filter : peopleFilter

  useEffect(() => {
    if (error) toastMessages.searchPeopleError(error)
  }, [error])

  useEffect(() => {
    if (results.total > 0 && results.page !== page) {
      const corrected = { tipo: 'personas', q: query, page: String(results.page) }
      if (filtro) corrected.filtro = filtro
      setSearchParams(corrected, { replace: true })
    }
  }, [results, page, query, filtro, setSearchParams])

  const pageHref = (target) => {
    const params = new URLSearchParams()

    params.set('tipo', 'personas')
    if (query) params.set('q', query)
    if (filtro) params.set('filtro', filtro)
    if (target > 1) params.set('page', String(target))

    return `?${params.toString()}`
  }

  const isFirstPage = shown.page <= 1
  const isLastPage = shown.page >= shown.totalPages

  const pages = useMemo(
    () => buildPageRange(shown.page, shown.totalPages),
    [shown.page, shown.totalPages]
  )

  const statusMessage = isLoading
    ? 'Buscando…'
    : error
      ? 'No pudimos completar la búsqueda'
      : query
        ? `${shown.total} ${shown.total === 1 ? 'resultado' : 'resultados'} para "${query}"`
        : ''

  return (
    <section className={`px-6 py-4 ${showStale ? 'opacity-60' : ''}`} aria-busy={isLoading}>
      <p className="sr-only" role="status">
        {statusMessage}
      </p>
      {isLoading && !showStale ? (
        <p className="text-muted-foreground TextRegluar">Buscando…</p>
      ) : error ? (
        <div className="py-12 text-center">
          <p className="text-foreground Header4 mb-1">No pudimos completar la búsqueda</p>
          <p className="text-muted-foreground TextRegluar">Revisá tu conexión y reintentá.</p>
          <button
            type="button"
            onClick={retry}
            className="TextRegluar Volume mt-3 rounded px-4 py-2"
          >
            Reintentar
          </button>
        </div>
      ) : shown.items.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-foreground Header4 mb-1">Sin resultados</p>
          <p className="text-muted-foreground TextRegluar">
            {query
              ? shownFilter === 'genre'
                ? `Nadie tiene "${query}" como género más escuchado. Probá con otro género.`
                : `No encontramos personas para "${query}". Probá con otro término.`
              : 'No hay personas para mostrar.'}
          </p>
        </div>
      ) : (
        <>
          <ul className="mx-auto flex max-w-md flex-col gap-3">
            {shown.items.map((person) => (
              <li key={`${shown.page}-${person.id}`}>
                <SearchPersonRow person={person} showGenre={shownFilter === 'genre'} />
              </li>
            ))}
          </ul>

          {shown.totalPages > 1 && (
            <Pagination className="mt-10">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    render={<Link to={pageHref(shown.page - 1)} />}
                    aria-disabled={isFirstPage}
                    className={isFirstPage ? 'pointer-events-none opacity-50' : undefined}
                  />
                </PaginationItem>

                {pages.map((entry, index) =>
                  entry === null ? (
                    <PaginationItem key={`gap-${index}`}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  ) : (
                    <PaginationItem key={entry}>
                      <PaginationLink
                        isActive={entry === shown.page}
                        render={<Link to={pageHref(entry)} />}
                      >
                        {entry}
                      </PaginationLink>
                    </PaginationItem>
                  )
                )}

                <PaginationItem>
                  <PaginationNext
                    render={<Link to={pageHref(shown.page + 1)} />}
                    aria-disabled={isLastPage}
                    className={isLastPage ? 'pointer-events-none opacity-50' : undefined}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </>
      )}
    </section>
  )
}