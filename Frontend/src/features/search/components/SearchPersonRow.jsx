import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import UserRow from '@/components/cards/UserRow.jsx'
import { FollowButton } from '@/features/social'
import { useAuth } from '@synthos/shared'
import { followUser, unfollowUser } from '@synthos/shared'
import { toastMessages } from '@/lib/toastMessages.js'
import { searchOriginState } from '../lib/breadcrumbOrigin.js'

/**
 * Resultado de la búsqueda de personas con botón seguir (TS-10b).
 *
 * A diferencia de `useFollow` (una persona por pantalla, pero dos llamadas por
 * cada una), acá la lista ya trae el estado en cada resultado desde
 * `GET /users/search`, así que la fila solo ejecuta la mutación puntual:
 * `followUser`/`unfollowUser` responden la relación post-cambio y no hace
 * falta volver a pedir la lista completa para actualizar un solo botón.
 *
 * El estado arranca del payload y la fila es dueña de su propio cambio
 * (optimista, con reversión si el service falla). Al cambiar de página el
 * padre cambia la `key` y la fila se remonta con el estado fresco.
 *
 * @param {{person: {id: string, username: string, avatarUrl?: string|null, bio?: string, isFollowing?: boolean, followsMe?: boolean}}} props
 */
export default function SearchPersonRow({ person, showGenre = false }) {
  const { user } = useAuth()
  const location = useLocation()
  const viewerId = user?.id ?? null
  const canFollow = Boolean(viewerId) && String(viewerId) !== String(person.id)

  const [following, setFollowing] = useState(() => Boolean(person.isFollowing))
  const [pending, setPending] = useState(false)

  const toggle = async () => {
    if (!canFollow || pending) return

    setPending(true)
    const previous = following
    const optimistic = !previous
    setFollowing(optimistic)

    try {
      const action = optimistic ? followUser : unfollowUser
      const next = await action(viewerId, person.id)
      setFollowing(next.isFollowing)
    } catch (cause) {
      setFollowing(previous)
      toastMessages.followToggleError(cause)
    } finally {
      setPending(false)
    }
  }

  // Relación mutua: la sigo (estado local) y esa persona ya me sigue (payload).
  const isMutual = following && Boolean(person.followsMe)
  // El copy del botón ya comunica el resto de los casos; el punto solo marca
  // el mutuo. "Seguir de vuelta" usa el mismo estilo que "Seguir".
  const followLabel = following ? 'Siguiendo' : person.followsMe ? 'Seguir de vuelta' : 'Seguir'

  return (
    <UserRow
      person={person}
      linkState={searchOriginState(location)}
      genre={showGenre ? person.topGenre : null}
      badge={
        isMutual ? (
          <span className="TextMedium text-muted-foreground inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="Fucsia h-1.5 w-1.5 shrink-0 rounded-full" />
            <span className="whitespace-nowrap">Te sigue</span>
          </span>
        ) : null
      }
      action={
        canFollow ? (
          <FollowButton
            canFollow={canFollow}
            isFollowing={following}
            onToggle={toggle}
            pending={pending}
            label={followLabel}
            className="mt-auto shrink-0 @sm:mt-0"
          />
        ) : null
      }
    />
  )
}