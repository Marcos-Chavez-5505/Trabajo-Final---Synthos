import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { describeQueueSource, usePlayer, useSongLyrics } from '@synthos/shared'
import { queueSourceRoute } from '@/lib/queueSourceRoute.js'
import collapseIcon from '@synthos/shared/assets/icons/collapse.svg'
import micVocalIcon from '@synthos/shared/assets/icons/mic-vocal.svg'
import { CoverArt, PlayingFrom, TrackInfo } from './Parts.jsx'
import LyricsPanel from './LyricsPanel.jsx'

/**
 * Fallback del origen cuando el overlay se abre sin una medición del botón:
 * abajo a la derecha, cerca de donde vive el botón del PlayerBar, con radio
 * suficiente para cubrir la pantalla.
 */
function defaultOrigin() {
  if (typeof window === 'undefined') return { x: 0, y: 0, radius: 0 }

  return {
    x: window.innerWidth - 40,
    y: window.innerHeight - 40,
    radius: Math.hypot(window.innerWidth, window.innerHeight),
  }
}

/**
 * Overlay de reproducción expandida, presentacional, sin estado propio.
 *
 * Consume del layout los datos de la canción actual, `open`/`onClose` (estado
 * global en PlayerContext) y `origin`: el centro/radio desde donde crece el
 * revelado circular al abrir. Los controles entran por slots para reutilizar los
 * componentes reales del player (`ProgressBar`, `TransportControls`,
 * `ActionControls`) en vez de duplicar su lógica.
 */
export default function ExpandedPlayer({
  open,
  onClose,
  origin,
  coverUrl,
  title,
  artist,
  progressSlot, // <ProgressBar />
  transportSlot, // anterior / play-pause / siguiente
  actionsSlot, // shuffle / repetir / favorito / añadir a playlist
  upNextSlot, // "A continuación" (cola con prioridad)
}) {
  const { queueSource, song, seek, roomMode } = usePlayer()
  const { lyrics } = useSongLyrics(song?.id, { enabled: open })
  const [showLyrics, setShowLyrics] = useState(false)
  const lyricsVisible = showLyrics && Boolean(lyrics)
  const reduceMotion = useReducedMotion()
  const point = origin ?? defaultOrigin()
  const from = `circle(0px at ${point.x}px ${point.y}px)`
  const to = `circle(${point.radius}px at ${point.x}px ${point.y}px)`
  const playingFrom = describeQueueSource(queueSource)
  const playingFromHref = playingFrom ? queueSourceRoute(queueSource) : null

  return (
    <motion.section
      inert={!open}
      initial={false}
      animate={{ clipPath: open ? to : from }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.5, ease: [0.2, 0, 0, 1] }}
      style={{ pointerEvents: open ? 'auto' : 'none' }}
      className={`Volume fixed left-0 right-0 top-0 z-[1000] h-dvh pb-[env(safe-area-inset-bottom)] text-[var(--ds-lighter)] ${
        lyricsVisible ? 'flex flex-col overflow-hidden' : 'overflow-y-auto'
      }`}
      data-state={open ? 'open' : 'closed'}
      role="dialog"
      aria-label="Reproductor expandido"
      aria-hidden={!open}
    >
      {/* Cabecera: solo el botón de minimizar. Queda fija al scrollear. */}
      <header className="Volume sticky top-0 z-2 flex items-center justify-between px-4 pb-2 pt-[calc(env(safe-area-inset-top,0px)+var(--ds-space-sm))]">
        <button
          type="button"
          className="grid size-(--ds-height-button) cursor-pointer place-items-center rounded-full border-0 bg-background/30 hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2"
          onClick={onClose}
          aria-label="Minimizar reproductor"
          tabIndex={open ? 0 : -1}
        >
          <img src={collapseIcon} alt="" aria-hidden="true" className="size-5" />
        </button>
        <button
          type="button"
          className={`grid size-(--ds-height-button) place-items-center rounded-full border-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${
            lyrics ? 'cursor-pointer hover:brightness-125' : 'cursor-not-allowed opacity-40'
          } ${lyricsVisible ? 'Fucsia' : 'bg-background/30'}`}
          onClick={() => {
            if (lyrics) setShowLyrics(!lyricsVisible)
          }}
          aria-label={lyrics ? 'Letra' : 'Letra no disponible'}
          title={lyrics ? undefined : 'Letra no disponible'}
          aria-pressed={lyricsVisible}
          aria-disabled={!lyrics}
          tabIndex={open ? 0 : -1}
        >
          <img src={micVocalIcon} alt="" aria-hidden="true" className="size-5" />
        </button>
      </header>

      {lyricsVisible ? (
        <LyricsPanel lyrics={lyrics} onSeekLine={roomMode ? null : seek} />
      ) : (
        <div className="mx-auto flex w-[min(600px,calc(100%_-_32px))] flex-col pb-[calc(env(safe-area-inset-bottom,0px)+var(--ds-space-xl))] pt-2">
          <CoverArt src={coverUrl} alt={`Carátula de ${title}`} />
          <TrackInfo title={title} artist={artist} />
          <PlayingFrom
            prefix={playingFrom?.prefix}
            name={playingFrom?.name}
            href={playingFromHref}
            onNavigate={onClose}
          />
          <div className="px-[18px] pt-[clamp(12px,3vh,28px)]">{progressSlot}</div>
          <div className="mt-[clamp(12px,4vh,40px)] flex justify-center gap-2">{transportSlot}</div>
          <div className="my-[clamp(12px,4vh,32px)] flex justify-center">{actionsSlot}</div>
          {upNextSlot}
        </div>
      )}
    </motion.section>
  )
}
