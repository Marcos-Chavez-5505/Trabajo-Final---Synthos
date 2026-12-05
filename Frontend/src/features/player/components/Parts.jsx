// Piezas visuales del reproductor expandido. Solo presentación.

import { Link } from 'react-router-dom'
import musicNoteIcon from '@synthos/shared/assets/icons/music_note.svg'

/**
 * Carátula cuadrada (como en mobile). Se acota a 420px y al 45% del alto de la
 * ventana para que en escritorio los controles entren sin scrollear.
 */
export function CoverArt({ src, alt }) {
  return (
    <div className="SurfaceLight mx-auto flex aspect-square w-full max-w-[min(420px,45vh)] items-center justify-center overflow-hidden rounded-(--ds-radius-lg)">
      {src ? (
        <img src={src} alt={alt} className="h-full w-full object-cover" />
      ) : (
        <img src={musicNoteIcon} alt="" aria-hidden="true" className="size-16" />
      )}
    </div>
  )
}

export function TrackInfo({ title, artist }) {
  return (
    <div className="mx-auto flex w-full max-w-[min(420px,45vh)] flex-col gap-1 pt-4">
      <h2 className="Header3 truncate">{title}</h2>
      <p className="TextLarge truncate text-(--ds-light-muted)">{artist}</p>
    </div>
  )
}

/**
 * Línea "Reproduciendo desde: {prefijo} · {nombre}". Sin nombre no se muestra:
 * las colas sin origen (o con origen pero sin label) quedan sin línea.
 *
 * El nombre va como enlace cuando `href` existe; al navegar se llama
 * `onNavigate` para cerrar el overlay. Si el destino no es navegable, queda
 * como texto plano.
 */
export function PlayingFrom({ prefix, name, href, onNavigate }) {
  if (!name) return null

  return (
    <p className="TextMedium max-w-full truncate pt-4 text-center font-bold text-(--ds-light-muted)">
      <span>Reproduciendo desde: </span>
      {prefix ? <span>{`${prefix} · `}</span> : null}
      {href ? (
        <Link
          to={href}
          onClick={onNavigate}
          aria-label={`Ir a ${name}`}
          className="text-(--ds-lighter) underline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {name}
        </Link>
      ) : (
        <span className="text-(--ds-lighter)">{name}</span>
      )}
    </p>
  )
}
