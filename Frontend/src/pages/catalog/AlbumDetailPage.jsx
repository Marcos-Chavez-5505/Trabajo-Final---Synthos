import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { usePlayer } from '@synthos/shared'
import { getAlbumById } from '@synthos/shared'
import { toastMessages } from '@/lib/toastMessages.js'
import MiniMediaCard from '@/components/cards/MiniMediaCard.jsx'
import QueueActionButton from '@/components/actions/QueueActionButton.jsx'
import Avatar from '@/components/ui/Avatar.jsx'
import useBreadcrumbLabel from '@/hooks/useBreadcrumbLabel.js'
import albumIcon from '@synthos/shared/assets/icons/album.svg'
import playIcon from '@synthos/shared/assets/icons/play.svg'

const TYPE_LABELS = { single: 'Sencillo', ep: 'EP', album: 'Álbum' }

/**
 * Detalle de un álbum: carátula, tipo y año arriba, y las canciones del disco.
 *
 * El botón "Reproducir" usa la cola del `PlayerContext` con las canciones que ya
 * trajo el endpoint, así que no hace falta una segunda request para escuchar.
 */
export default function AlbumDetailPage() {
  const { id } = useParams()
  const { playSongs, addToQueue, roomMode } = usePlayer()

  const [response, setResponse] = useState({ key: null, album: null, error: false })
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    let active = true

    setResponse({ key: String(id), album: null, error: false })

    getAlbumById(id)
      .then((album) => {
        if (active) setResponse({ key: String(id), album, error: false })
      })
      .catch((cause) => {
        if (!active) return

        setResponse({ key: String(id), album: null, error: true })
        toastMessages.albumDetailError(cause)
      })

    return () => {
      active = false
    }
  }, [id, reloadToken])

  const isCurrent = response.key === String(id)
  const album = isCurrent ? response.album : null
  const error = isCurrent ? response.error : null

  useBreadcrumbLabel(
    '/albums/:id',
    isCurrent ? (album?.name ?? null) : undefined
  )

  if (error) {
    return (
      <section className="px-6 py-16 text-center md:px-10">
        <h1 className="text-foreground Header4">No hay un álbum para mostrar</h1>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => setReloadToken((value) => value + 1)}
            className="TextRegluar Volume rounded px-4 py-2"
          >
            Reintentar
          </button>
          <Link to="/albums" className="text-accent inline-block rounded px-4 py-2">
            Volver a álbumes
          </Link>
        </div>
      </section>
    )
  }

  if (!album) {
    return (
      <section className="px-6 py-16 text-center md:px-10">
        <h1 className="sr-only">Álbum</h1>
        <p className="text-muted-foreground TextRegluar">Cargando álbum…</p>
      </section>
    )
  }

  const hasCover = Boolean(album.coverUrl)
  const coverStyle = hasCover ? { '--cover-url': `url(${album.coverUrl})` } : undefined
  const artistName = album.artistName ?? 'Artista desconocido'
  const artistPath = album.artistId ? `/artistas/${album.artistId}` : null

  return (
    <section className="px-6 py-4 md:px-10">
      <header
        className={`-mx-6 flex flex-wrap items-start gap-6 px-6 py-10 md:-mx-10 md:gap-10 md:px-10 ${
          hasCover ? 'HeaderGlow' : ''
        }`}
        style={coverStyle}
      >
        <div
          className={`CardRadius relative flex h-44 w-44 shrink-0 items-center justify-center ${
            hasCover ? 'CoverGlow' : 'Light'
          }`}
          style={coverStyle}
        >
          {hasCover ? (
            <img
              src={album.coverUrl}
              alt={`Carátula de ${album.name}`}
              className="CardRadius absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <img
              src={albumIcon}
              alt=""
              aria-hidden="true"
              className="mx-auto h-10 w-10 invert opacity-50"
            />
          )}
        </div>

        <div className="relative z-10 flex min-w-0 flex-1 flex-col self-stretch">
          <p className="text-accent TextMedium font-bold uppercase">
            {TYPE_LABELS[album.type] ?? album.type}
            {album.releaseYear ? ` · ${album.releaseYear}` : ''}
          </p>
          <h1 className="Header2 mt-1 truncate">{album.name}</h1>
          <div className="mt-2 flex min-w-0 items-center gap-2">
            <Avatar
              src={album.artistPictureUrl}
              name={artistName}
              to={artistPath ?? undefined}
              className="h-8 w-8"
            />
            {artistPath ? (
              <Link to={artistPath} className="text-foreground TextRegluar truncate hover:underline">
                {artistName}
              </Link>
            ) : (
              <span className="text-muted-foreground TextRegluar truncate">{artistName}</span>
            )}
          </div>
          <p className="text-muted-foreground TextMedium mt-auto flex min-h-12 items-center pt-4">
            {album.songs.length} {album.songs.length === 1 ? 'canción' : 'canciones'}
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2 self-end">
          <QueueActionButton
            onAdd={() => addToQueue(album.songs)}
            label={`Añadir ${album.name} a la cola`}
            disabled={album.songs.length === 0 || roomMode}
            className="h-10 w-10 bg-transparent"
            iconClassName="h-5 w-5"
          />
          <button
            type="button"
            onClick={() =>
              playSongs(album.songs, 0, {
                type: 'album',
                id: album.id,
                label: album.name,
              })
            }
            disabled={album.songs.length === 0}
            aria-label={`Reproducir ${album.name}`}
            className="Fucsia flex h-12 w-12 cursor-pointer items-center justify-center rounded-full transition duration-150 hover:brightness-80 active:scale-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <img src={playIcon} alt="" aria-hidden="true" className="h-6 w-6" />
          </button>
        </div>
      </header>

      {album.songs.length === 0 ? (
        <p className="text-muted-foreground TextRegluar mt-10">
          Este álbum todavía no tiene canciones cargadas.
        </p>
      ) : (
        <ul className="mt-10 flex flex-wrap gap-x-4 gap-y-6">
          {album.songs.map((song, index) => (
            <li key={song.id}>
              <MiniMediaCard
                title={song.title}
                artist={song.artist ?? album.artistName ?? 'Artista desconocido'}
                label={song.genre}
                coverUrl={song.coverUrl}
                onPlay={() =>
                  playSongs(album.songs, index, {
                    type: 'album',
                    id: album.id,
                    label: album.name,
                  })
                }
                onAddToQueue={() => addToQueue(song)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
