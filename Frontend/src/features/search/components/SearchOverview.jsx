import { useEffect } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  usePlayer,
  useArtists,
  useSearchSongs,
  useSearchAlbums,
  useSearchPeople,
  ALBUM_TYPE_LABELS,
} from '@synthos/shared'
import chevronRightIcon from '@synthos/shared/assets/icons/chevron_right.svg'
import ArtistCard from '@/components/cards/ArtistCard.jsx'
import MiniMediaCard from '@/components/cards/MiniMediaCard.jsx'
import { HomeSection } from '@/features/home'
import { toastMessages } from '@/lib/toastMessages.js'
import { searchOriginState } from '../lib/breadcrumbOrigin.js'
import { searchTabHref } from '../lib/searchType.js'
import SearchPersonRow from './SearchPersonRow.jsx'

const PREVIEW_COUNT = 5

function SeeAllLink({ to, label }) {
  return (
    <Link
      to={to}
      aria-label={label}
      className="Fucsia mx-6 grid size-12 shrink-0 place-items-center rounded-full transition duration-150 hover:brightness-80 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <img src={chevronRightIcon} alt="" aria-hidden="true" className="size-5" />
    </Link>
  )
}

function SectionError({ title, onRetry }) {
  return (
    <section className="mt-10" aria-label={title}>
      <h2 className="Header4 mb-4">{title}</h2>
      <p className="text-muted-foreground TextRegluar">No pudimos completar la búsqueda.</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="TextRegluar Volume mt-3 rounded px-4 py-2">
          Reintentar
        </button>
      )}
    </section>
  )
}

export default function SearchOverview() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { playSongs, addToQueue } = usePlayer()

  const query = searchParams.get('q') ?? ''
  const originState = searchOriginState(location)

  const songs = useSearchSongs(query, 1, 'title')
  const artists = useArtists(query, 1)
  const albums = useSearchAlbums(query, 1)
  const people = useSearchPeople(query, 1, PREVIEW_COUNT)

  useEffect(() => {
    if (songs.error) toastMessages.searchSongsError(songs.error)
  }, [songs.error])

  useEffect(() => {
    if (artists.error) toastMessages.artistsLoadError(artists.error)
  }, [artists.error])

  useEffect(() => {
    if (albums.error) toastMessages.searchAlbumsError(albums.error)
  }, [albums.error])

  useEffect(() => {
    if (people.error) toastMessages.searchPeopleError(people.error)
  }, [people.error])

  const previewSongs = songs.results.items.slice(0, PREVIEW_COUNT)
  const previewArtists = artists.results.items.slice(0, PREVIEW_COUNT)
  const previewAlbums = albums.results.items.slice(0, PREVIEW_COUNT)
  const previewPeople = people.results.items.slice(0, PREVIEW_COUNT)
  const artistsLoading = !artists.isCurrent

  const isLoading = songs.isLoading || artistsLoading || albums.isLoading || people.isLoading
  const hasError = Boolean(songs.error || artists.error || albums.error || people.error)
  const isEmpty =
    !isLoading &&
    !hasError &&
    previewSongs.length === 0 &&
    previewArtists.length === 0 &&
    previewAlbums.length === 0 &&
    previewPeople.length === 0

  const statusMessage = isLoading
    ? 'Buscando…'
    : isEmpty
      ? 'Sin resultados'
      : query
        ? `Resultados para "${query}"`
        : ''

  return (
    <div className="px-6 pb-6" aria-busy={isLoading}>
      <p className="sr-only" role="status">
        {statusMessage}
      </p>

      {isEmpty ? (
        <div className="py-12 text-center">
          <p className="text-foreground Header4 mb-1">Sin resultados</p>
          <p className="text-muted-foreground TextRegluar">
            {query
              ? `No encontramos nada para "${query}". Probá con otro término.`
              : 'No hay nada para mostrar.'}
          </p>
        </div>
      ) : (
        <>
          {songs.error ? (
            <SectionError title="Canciones" onRetry={songs.retry} />
          ) : (
            <HomeSection
              title="Canciones"
              inset="compact"
              loading={songs.isLoading}
              items={previewSongs}
              skeletonCount={PREVIEW_COUNT}
              skeleton={<div className="MiniMediaCardWidth aspect-square bg-muted animate-pulse CardRadius" />}
              renderItem={(song, index) => (
                <MiniMediaCard
                  title={song.title}
                  artist={song.artist}
                  label={song.genre}
                  coverUrl={song.coverUrl}
                  onPlay={() => playSongs(previewSongs, index, { type: 'search', label: query })}
                  onAddToQueue={() => addToQueue(song)}
                />
              )}
              trailing={
                <SeeAllLink to={searchTabHref('canciones', query)} label="Ver todas las canciones" />
              }
            />
          )}

          {artists.error ? (
            <SectionError title="Artistas" />
          ) : (
            <HomeSection
              title="Artistas"
              inset="compact"
              loading={artistsLoading}
              items={previewArtists}
              skeletonCount={PREVIEW_COUNT}
              skeleton={<div className="MiniMediaCardWidth aspect-square rounded-full bg-muted animate-pulse" />}
              renderItem={(artist) => <ArtistCard artist={artist} linkState={originState} />}
              trailing={<SeeAllLink to={searchTabHref('artistas', query)} label="Ver todos los artistas" />}
            />
          )}

          {albums.error ? (
            <SectionError title="Álbumes" onRetry={albums.retry} />
          ) : (
            <HomeSection
              title="Álbumes"
              inset="compact"
              loading={albums.isLoading}
              items={previewAlbums}
              skeletonCount={PREVIEW_COUNT}
              skeleton={<div className="MiniMediaCardWidth aspect-square bg-muted animate-pulse CardRadius" />}
              renderItem={(album) => (
                <MiniMediaCard
                  title={album.name}
                  artist={album.artistName ?? 'Artista desconocido'}
                  label={ALBUM_TYPE_LABELS[album.type] ?? album.type}
                  coverUrl={album.coverUrl}
                  onPlay={() => navigate(`/albums/${album.id}`, { state: originState })}
                  dimOnHover
                />
              )}
              trailing={<SeeAllLink to={searchTabHref('albumes', query)} label="Ver todos los álbumes" />}
            />
          )}

          {people.error ? (
            <SectionError title="Personas" onRetry={people.retry} />
          ) : (
            <HomeSection
              title="Personas"
              inset="compact"
              loading={people.isLoading}
              items={previewPeople}
              skeletonCount={PREVIEW_COUNT}
              skeleton={<div className="h-24 w-[min(28rem,85vw)] rounded-xl bg-muted animate-pulse" />}
              renderItem={(person) => (
                <div className="h-full w-[min(28rem,85vw)]">
                  <SearchPersonRow person={person} />
                </div>
              )}
              trailing={<SeeAllLink to={searchTabHref('personas', query)} label="Ver todas las personas" />}
            />
          )}
        </>
      )}
    </div>
  )
}
