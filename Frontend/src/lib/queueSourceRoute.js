/**
 * Traduce el origen de la cola (`PlayerContext.queueSource`) a una ruta del
 * router web. `shared/` no conoce rutas: el mapeo vive acá.
 *
 * Devuelve `null` cuando el origen no tiene destino navegable (cola, o un tipo
 * sin id). No verifica que la entidad siga existiendo: el plan no agrega una
 * request solo para decidir si el nombre va como enlace.
 *
 * @param {{type: string, id: string|number|null, label: string|null}|null} source
 * @returns {string|null}
 */
export function queueSourceRoute(source) {
  if (!source) return null

  switch (source.type) {
    case 'playlist':
    case 'favorites':
      return source.id == null ? null : `/playlists/${source.id}`
    case 'album':
      return source.id == null ? null : `/albums/${source.id}`
    case 'artist':
      return source.id == null ? null : `/artistas/${source.id}`
    case 'room':
      return source.id == null ? null : `/salas/${source.id}`
    case 'search':
      return source.label ? `/buscar?q=${encodeURIComponent(source.label)}` : null
    case 'mood':
      return '/animo'
    case 'home':
      return '/home'
    case 'recommendation':
      return source.id == null ? null : `/profile/${source.id}`
    default:
      return null
  }
}
