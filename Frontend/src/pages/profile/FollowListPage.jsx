import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { toastMessages } from '@/lib/toastMessages.js'
import Avatar from '@/components/ui/Avatar.jsx'
import SearchPersonRow from '@/features/search/components/SearchPersonRow.jsx'
import { buildPageRange, useAuth, useFollowList } from '@synthos/shared'
import useBreadcrumbLabel from '@/hooks/useBreadcrumbLabel.js'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'

const TIPOS = ['seguidores', 'siguiendo']

export default function FollowListPage({ relation: requested }) {
  const [attempt, setAttempt] = useState(0)

  return (
    <FollowListContent
      key={attempt}
      relation={requested}
      onRetry={() => setAttempt((value) => value + 1)}
    />
  )
}

function FollowListContent({ relation: requested, onRetry }) {
  const { id } = useParams()
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  const isOwn = !id
  const personId = isOwn ? (user?.id ?? null) : id
  const relation = TIPOS.includes(requested) ? requested : 'seguidores'
  const page = Math.max(Number(searchParams.get('page')) || 1, 1)

  const { isCurrent, people, results, person, error } = useFollowList(personId, relation, page)

  useEffect(() => {
    if (results.total > 0 && results.page !== page) {
      setSearchParams(results.page > 1 ? { page: String(results.page) } : {}, { replace: true })
    }
  }, [results, page, setSearchParams])

  const pages = useMemo(
    () => buildPageRange(results.page, results.totalPages),
    [results.page, results.totalPages]
  )

  // En la lista ajena, la miga del padre `/profile/:id` la publica esta página
  // con el username que ya carga `useFollowList`.
  useBreadcrumbLabel(
    '/profile/:id',
    isOwn ? null : isCurrent ? (person?.username ?? null) : undefined
  )

  useEffect(() => {
    if (error) toastMessages.followListLoadError(error)
  }, [error])

  if (!personId) {
    return (
      <div className="px-6 py-4 md:px-10">
        <p className="text-muted-foreground TextRegluar">
          Iniciá sesión para ver tu lista.
        </p>
      </div>
    )
  }

  const title = relation === 'seguidores' ? 'Seguidores' : 'Seguidos'

  const backTo = isOwn ? '/perfil' : `/profile/${personId}`

  const pageHref = (target) => (target > 1 ? `?page=${target}` : '?')
  const isFirstPage = results.page <= 1
  const isLastPage = results.page >= results.totalPages

  const empty = (() => {
    if (relation === 'seguidores') {
      return isOwn
        ? 'Tu lista de seguidores está vacía.'
        : 'Esta persona todavía no tiene seguidores.'
    }
    return isOwn ? 'No seguís a nadie todavía.' : 'Esta persona no sigue a nadie.'
  })()

  return (
    <div className="px-6 py-4 md:px-10">
      <div className="flex items-center gap-4">
        {person && (
          <Avatar
            src={person.avatarUrl}
            name={person.username}
            to={backTo}
            className="h-14 w-14"
          />
        )}

        <div className="min-w-0">
          <h1 className="Header3">{title}</h1>
          <p className="text-muted-foreground TextMedium truncate">
            {person ? (
              <Link to={backTo} className="hover:underline">
                {person.username}
              </Link>
            ) : (
              'Persona'
            )}
          </p>
        </div>
      </div>

      {!isCurrent ? (
        <p className="text-muted-foreground TextRegluar mt-8">Cargando…</p>
      ) : people.length === 0 ? (
        <div className="mt-8">
          <p className="text-foreground Header4 mb-1">
            {isOwn ? 'Todavía no hay nadie' : 'Sin nadie por ahora'}
          </p>
          <p className="text-muted-foreground TextRegluar">{empty}</p>
          {error && (
            <button
              type="button"
              onClick={onRetry}
              className="TextRegluar Volume mt-4 rounded px-4 py-2"
            >
              Reintentar
            </button>
          )}
        </div>
      ) : (
        <>
          <ul className="mx-auto mt-8 flex max-w-2xl flex-col gap-3">
            {people.map((entry) => (
              <li key={`${results.page}-${entry.id}`}>
                <SearchPersonRow person={entry} />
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
                  )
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
    </div>
  )
}