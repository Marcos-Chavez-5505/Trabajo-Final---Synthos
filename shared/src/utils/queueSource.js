// Origen de la cola del reproductor: de qué playlist, álbum, sala, búsqueda, etc.
// salió lo que está sonando. `shared/` no guarda rutas: cada plataforma traduce
// `type` + `id` a su navegación.
//
// El objeto normalizado conserva `playlistId` e `isFavorites` porque con eso la
// sincronización de la cola (quitar canciones, vaciarla al borrar la playlist)
// sigue funcionando igual que antes.

const TYPES = [
  'playlist',
  'favorites',
  'album',
  'artist',
  'room',
  'search',
  'mood',
  'home',
  'recommendation',
  'queue',
]

const PREFIXES = {
  playlist: 'Playlist',
  album: 'Álbum',
  artist: 'Artista',
  room: 'Sala',
  search: 'Búsqueda',
  mood: 'Ánimo',
  recommendation: 'Recomendaciones de',
}

/**
 * Deduce el `type` de los llamadores viejos, que solo mandaban la referencia de
 * sincronización (`{ playlistId }`, `{ roomId }`, `{ albumId }`).
 */
function inferType(source) {
  if (TYPES.includes(source.type)) return source.type
  if (source.isFavorites) return 'favorites'
  if (source.playlistId != null) return 'playlist'
  if (source.roomId != null) return 'room'
  if (source.albumId != null) return 'album'

  return null
}

/**
 * Normaliza el origen de la cola. Acepta tanto la forma nueva
 * (`{ type, id, label }`) como las formas viejas que solo traen `playlistId`,
 * `roomId` o `albumId`.
 *
 * Si falta `label`, el origen se conserva para la sincronización de la cola pero
 * `describeQueueSource()` no devuelve texto: la línea no se muestra.
 *
 * @param {{type?: string, id?: string|number|null, label?: string,
 *   playlistId?: string|number, isFavorites?: boolean, roomId?: string|number,
 *   albumId?: string|number}|null} source
 * @returns {{type: string, id: string|number|null, label: string|null,
 *   playlistId?: string|number, isFavorites?: boolean}|null}
 */
export function makeQueueSource(source) {
  if (!source) return null

  const type = inferType(source)

  if (!type) return null

  const rawId = source.id ?? source.playlistId ?? source.roomId ?? source.albumId ?? null
  const id = rawId == null || rawId === '' ? null : rawId
  const label =
    typeof source.label === 'string' && source.label.trim() !== ''
      ? source.label.trim()
      : null

  const normalized = { type, id, label }

  if (type === 'playlist' || type === 'favorites') {
    normalized.playlistId = source.playlistId ?? id
    normalized.isFavorites = type === 'favorites'
  }

  return normalized
}

/**
 * Texto que muestran ambas plataformas: `Reproduciendo desde: {prefix} · {name}`.
 * Sin prefijo, solo el nombre (favoritos, home, cola).
 *
 * @param {object|null} source Origen tal como lo guarda `PlayerContext`.
 * @returns {{prefix: string|null, name: string}|null}
 */
export function describeQueueSource(source) {
  const normalized = makeQueueSource(source)

  if (!normalized) return null

  const { type, label } = normalized

  if (type === 'queue') return { prefix: null, name: 'Tu cola' }
  if (!label) return null

  if (type === 'search') return { prefix: PREFIXES.search, name: `«${label}»` }
  if (type === 'favorites' || type === 'home') return { prefix: null, name: label }

  return { prefix: PREFIXES[type] ?? null, name: label }
}
