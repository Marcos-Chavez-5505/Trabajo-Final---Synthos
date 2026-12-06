import { Link } from 'react-router-dom'
import Avatar from '@/components/ui/Avatar.jsx'

export default function UserRow({ person, action = null, badge = null, genre = null, linkState }) {
  return (
    <div className="@container SurfaceLight h-full w-full max-w-md rounded-xl p-5 hover:bg-(--ds-volume)/60">
      <div className="flex h-full flex-col gap-4">
        <div className="flex flex-1 flex-col gap-4 @sm:flex-row @sm:items-center">
          <Link
            to={`/profile/${person.id}`}
            state={linkState}
            className="flex min-w-0 items-center gap-4 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring @sm:flex-1"
          >
            <Avatar src={person.avatarUrl} name={person.username} className="h-14 w-14" />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <p className="text-foreground TextRegluar max-w-full truncate">{person.username}</p>
                {badge}
              </div>
              <p className="text-muted-foreground TextMedium mt-1 line-clamp-2 wrap-anywhere">
                {person.bio || 'Sin bio todavía.'}
              </p>
            </div>
          </Link>

          {action}
        </div>

        {genre ? (
          <p className="Volume text-accent TextMedium max-w-full self-start truncate rounded-full px-3 py-1 font-bold uppercase">
            <span className="sr-only">Género más escuchado: </span>
            {genre}
          </p>
        ) : null}
      </div>
    </div>
  )
}
