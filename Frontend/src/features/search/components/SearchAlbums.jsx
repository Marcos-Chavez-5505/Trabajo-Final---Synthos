import { useEffect, useMemo } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { buildPageRange, useSearchAlbums, ALBUM_TYPE_LABELS } from '@synthos/shared'
import MiniMediaCard from '@/components/cards/MiniMediaCard.jsx'
import { toastMessages } from '@/lib/toastMessages.js'
import { searchOriginState } from '../lib/breadcrumbOrigin.js'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'

export default function SearchAlbums() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()

  const query = searchParams.get('q') ?? ''
  const page = Math.max(Number(searchParams.get('page')) || 1, 1)
  const filtro = searchParams.get('filtro')

  const { isLoading, error, results, retry } = useSearchAlbums(query, page)

  useEffect(() => {
    if (error) toastMessages.searchAlbumsError(error)
  }, [error])

  useEffect(() => {
    if (results.total > 0 && results.page !== page) {
      const corrected = { tipo: 'albumes', q: query, page: String(results.page) }
      if (filtro) corrected.filtro = filtro
      setSearchParams(corrected, { replace: true })
    }
  }, [results, page, query, filtro, setSearchParams])

  const pageHref = (target) => {
    const params = new URLSearchParams()

    params.set('tipo', 'albumes')
    if (query) params.set('q', query)
    if (filtro) params.set('filtro', filtro)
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
              ? `No encontramos álbumes para "${query}". Probá con otro término.`
              : 'No hay álbumes para mostrar.'}
          </p>
        </div>
      ) : (
        <>
          <ul className="flex flex-wrap gap-x-4 gap-y-6">
            {results.items.map((album) => (
              <li key={album.id}>
                <MiniMediaCard
                  title={album.name}
                  artist={album.artistName ?? 'Artista desconocido'}
                  label={ALBUM_TYPE_LABELS[album.type] ?? album.type}
                  coverUrl={album.coverUrl}
                  onPlay={() =>
                    navigate(`/albums/${album.id}`, { state: searchOriginState(location) })
                  }
                  dimOnHover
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