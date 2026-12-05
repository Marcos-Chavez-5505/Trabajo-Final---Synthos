import { useMemo, useRef, useState } from 'react'
import MediaCard from '@/components/cards/MediaCard.jsx'
import { buildPageRange, usePlayer } from '@synthos/shared'
import { MOOD_LABELS } from '@/features/mood/lib/moodDetection.js'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'

const PAGE_SIZE = 6

/**
 * Lista de canciones para el estado de ánimo detectado (TS-20).
 *
 * Reusa `MediaCard` (regla 2 de AGENTS.md) y el reproductor global: la cola se
 * arma con la lista completa para que el usuario pueda seguir con siguiente o
 * anterior sin volver a la pantalla. La paginación es local porque el service
 * devuelve todas las canciones del estado de una vez.
 */
export default function MoodResults({ mood, songs }) {
  const { playSongs, addToQueue } = usePlayer()
  const sectionRef = useRef(null)
  const [requestedPage, setRequestedPage] = useState(1)

  const totalPages = Math.max(Math.ceil((songs?.length ?? 0) / PAGE_SIZE), 1)
  const page = Math.min(requestedPage, totalPages)
  const pages = useMemo(() => buildPageRange(page, totalPages), [page, totalPages])

  if (songs === null) return null

  const start = (page - 1) * PAGE_SIZE
  const visible = songs.slice(start, start + PAGE_SIZE)
  const isFirstPage = page <= 1
  const isLastPage = page >= totalPages

  const goToPage = (next) => {
    if (next < 1 || next > totalPages || next === page) return
    setRequestedPage(next)
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const pageButton = (target) => (
    <span
      role="button"
      tabIndex={0}
      onClick={() => goToPage(target)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          goToPage(target)
        }
      }}
    />
  )

  return (
    <section ref={sectionRef} className="mt-10 scroll-mt-24">
      <h2 className="Header4">
        Canciones
        {mood && (
          <span className="text-(--ds-light-muted)"> · {MOOD_LABELS[mood]}</span>
        )}
      </h2>

      {songs.length === 0 ? (
        <p className="mt-3 TextRegluar text-(--ds-light-muted)">
          Todavía no hay canciones para este ánimo.
        </p>
      ) : (
        <>
          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-6">
            {visible.map((song, index) => (
              <li key={song.id}>
                <MediaCard
                  title={song.title}
                  artist={song.artist}
                  label={song.genre ?? ''}
                  coverUrl={song.coverUrl}
                  onPlay={() =>
                    playSongs(songs, start + index, {
                      type: 'mood',
                      label: mood ? MOOD_LABELS[mood] : null,
                    })
                  }
                  onAddToQueue={() => addToQueue(song)}
                />
              </li>
            ))}
          </ul>

          {totalPages > 1 && (
            <Pagination className="mt-10">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    render={pageButton(page - 1)}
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
                      <PaginationLink isActive={entry === page} render={pageButton(entry)}>
                        {entry}
                      </PaginationLink>
                    </PaginationItem>
                  ),
                )}

                <PaginationItem>
                  <PaginationNext
                    render={pageButton(page + 1)}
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
