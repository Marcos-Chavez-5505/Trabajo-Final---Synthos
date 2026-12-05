import { useMemo } from 'react'
import musicNoteIcon from '@synthos/shared/assets/icons/music_note.svg'
import QueueActionButton from '@/components/actions/QueueActionButton.jsx'
import GenresTicker from '@/components/cards/GenresTicker.jsx'

/**
 * Tarjeta de canción compacta, sin overlay: carátula cuadrada y texto debajo
 * (título, artista, label). Es la variante plana de las filas secundarias del
 * Home.
 *
 * Medidas fijas del diseño (ver `temp/MediaCard _ MiniMediaCard — preview.html`):
 * ancho 150px, radio 6px, thumb 1:1, separación carátula→título 8px y 2px entre
 * las líneas de texto. Los valores salen de `utilities.css` → `tokens.css`.
 *
 * Presentacional: no pide datos ni toca el player. Quien la usa pasa `onPlay` y,
 * si quiere ofrecer la acción, `onAddToQueue`. El botón de cola queda siempre
 * visible en mobile y aparece al hover desde `md`.
 */
export default function MiniMediaCard({
  title,
  artist,
  label,
  coverUrl = null,
  onPlay,
  onAddToQueue,
  dimOnHover = false,
}) {
  const genres = useMemo(() => (label ? label.split(' · ') : []), [label])

  const handleKeyDown = (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return

    event.preventDefault()
    onPlay()
  }

  return (
    <article className="group relative MiniMediaCardWidth shrink-0">
      <div
        onClick={onPlay}
        role={onPlay ? 'button' : undefined}
        tabIndex={onPlay ? 0 : undefined}
        onKeyDown={onPlay ? handleKeyDown : undefined}
        className={`Light mb-2 flex aspect-square w-full cursor-pointer items-center justify-center overflow-hidden CardRadius ${
          dimOnHover ? 'transition-opacity group-hover:opacity-90' : ''
        }`}
      >
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={`Carátula de ${title}`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        ) : (
          <img src={musicNoteIcon} alt="" aria-hidden="true" className="h-8 w-8 invert opacity-60" />
        )}
      </div>

      {onAddToQueue && (
        <QueueActionButton
          onAdd={onAddToQueue}
          label={`Añadir ${title} a la cola`}
          className="Volume absolute right-1.5 top-1.5 h-8 w-8 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
          iconClassName="h-4 w-4"
        />
      )}

      <p className="text-foreground TextRegluar truncate">{title}</p>
      <p className="text-muted-foreground TextMedium mt-0.5 truncate">{artist}</p>
      <div className="text-accent TextMedium mt-0.5 font-bold uppercase">
        <GenresTicker genres={genres} />
      </div>
    </article>
  )
}