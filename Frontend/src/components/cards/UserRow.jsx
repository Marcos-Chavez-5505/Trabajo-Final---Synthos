import { Link } from 'react-router-dom'
import Avatar from '@/components/ui/Avatar.jsx'

export default function UserRow({ person, action = null, nameAdornment = null }) {
  return (
    <div className="SurfaceLight CardRadius flex items-center gap-3 p-4">
      <Link
        to={`/profile/${person.id}`}
        className="flex min-w-0 flex-1 items-center gap-4 hover:opacity-90"
      >
        <Avatar src={person.avatarUrl} name={person.username} className="h-12 w-12" />

        <div className="min-w-0 flex-1">
          {/* El nombre trunca solo; el adorno queda fuera del truncado para
              que nunca se parta ni empuje la fila. */}
          <div className="flex min-w-0 items-center gap-2">
            <p className="text-foreground TextRegluar min-w-0 truncate">{person.username}</p>
            {nameAdornment}
          </div>
          <p className="text-muted-foreground TextMedium mt-0.5 truncate">
            {person.bio || 'Sin bio todavía.'}
          </p>
        </div>
      </Link>

      {action}
    </div>
  )
}