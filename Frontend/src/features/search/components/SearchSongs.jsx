import { useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  usePlayer,
  buildPageRange,
  useSearchSongs,
  SONG_SEARCH_FILTERS,
  DEFAULT_SONG_SEARCH_FILTER,
} from '@synthos/shared'
import MiniMediaCard from '@/components/cards/MiniMediaCard.jsx'
import { toastMessages } from '@/lib/toastMessages.js'
import SearchArtistsRow from './SearchArtistsRow.jsx'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'

export default function SearchSongs() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { playSongs, addToQueue } = usePlayer()

  const query = searchParams.get('q') ?? ''
  const page = Math.max(Number(searchParams.get('page')) || 1, 1)
  const requestedFilter = searchParams.get('filtro')
  const filtro = SONG_SEARCH_FILTERS.includes(requestedFilter)
    ? requestedFilter
    : DEFAULT_SONG_SEARCH_FILTER

  const { isLoading, error, results, retry } = useSearchSongs(query, page, filtro)

  useEffect(() => {
    if (error) toastMessages.searchSongsError(error)
  }, [error])

  // El service acota la página a un rango válido. Si la URL pedía una que ya no
  // existe (bajó el total de resultados al cambiar la query), se corrige en la
  // URL en vez de mostrar un "sin resultados" engañoso.
  useEffect(() => {
    if (results.total > 0 && results.page !== page) {
      setSearchParams(
        { tipo: 'canciones', q: query, filtro, page: String(results.page) },
        { replace: true }
      )
    }
  }, [results, page, query, filtro, setSearchParams])

  const pageHref = (target) => {
    const params = new URLSearchParams()

    params.set('tipo', 'canciones')
    if (query) params.set('q', query)
    params.set('filtro', filtro)
    if (target > 1) params.set('page', String(target))

    return `?${params.toString()}`
  }

  const isFirstPage = results.page <= 1
  const isLastPage = results.page >= results.totalPages

  const pages = useMemo(
    () => buildPageRange(results.page, results.totalPages),
    [results.page, results.totalPages],
  )

  const statusMessage = isLoading
    ? 'Buscando…'
    : error
      ? 'No pudimos completar la búsqueda'
      : query
        ? `${results.total} ${results.total === 1 ? 'resultado' : 'resultados'} para "${query}"`
        : ''

  return (
    <section className="px-6 py-4" aria-busy={isLoading}>
      <p className="sr-only" role="status">
        {statusMessage}
      </p>
      {filtro === 'artist' && <SearchArtistsRow query={query} />}
      {isLoading ? (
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
      ) : results.items.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-foreground Header4 mb-1">Sin resultados</p>
          <p className="text-muted-foreground TextRegluar">
            {query
              ? `No encontramos canciones para "${query}". Probá con otro término.`
              : 'No hay canciones para mostrar.'}
          </p>
        </div>
      ) : (
        <>
          <ul className="flex flex-wrap gap-x-4 gap-y-6">
            {results.items.map((song, index) => (
              <li key={song.id}>
                <MiniMediaCard
                  title={song.title}
                  artist={song.artist}
                  label={song.genre}
                  coverUrl={song.coverUrl}
                  onPlay={() =>
                    playSongs(results.items, index, { type: 'search', label: query })
                  }
                  onAddToQueue={() => addToQueue(song)}
                />
              </li>
            ))}
          </ul>

          {results.totalPages > 1 && (
            <Pagination className="mt-10">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    render={<Link to={pageHref(results.page - 1)} />}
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
                        isActive={entry === results.page}
                        render={<Link to={pageHref(entry)} />}
                      >
                        {entry}
                      </PaginationLink>
                    </PaginationItem>
                  ),
                )}

                <PaginationItem>
                  <PaginationNext
                    render={<Link to={pageHref(results.page + 1)} />}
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