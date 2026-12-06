import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useArtists } from '@synthos/shared'
import ArtistCard from '@/components/cards/ArtistCard.jsx'
import { HomeSection } from '@/features/home'
import { toastMessages } from '@/lib/toastMessages.js'
import { searchOriginState } from '../lib/breadcrumbOrigin.js'

export default function SearchArtistsRow({ query }) {
  const location = useLocation()
  const { isCurrent, error, results } = useArtists(query, 1)
  const originState = searchOriginState(location)

  useEffect(() => {
    if (error) toastMessages.artistsLoadError(error)
  }, [error])

  if (error || (isCurrent && results.items.length === 0)) return null

  return (
    <>
      <div className="mb-8 [&>section]:mt-0">
        <HomeSection
          title="Artistas"
          inset="compact"
          loading={!isCurrent}
          items={results.items}
          skeletonCount={5}
          skeleton={<div className="MiniMediaCardWidth aspect-square rounded-full bg-muted animate-pulse" />}
          renderItem={(artist) => <ArtistCard artist={artist} linkState={originState} />}
        />
      </div>
      <h2 className="Header4 mb-4">Canciones</h2>
    </>
  )
}
