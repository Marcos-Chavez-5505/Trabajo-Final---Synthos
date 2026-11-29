/**
 * Traduce el origen de la cola (`PlayerContext.queueSource`) a un destino de
 * React Navigation. `shared/` no conoce la navegación: el mapeo vive acá.
 *
 * El reproductor expandido cuelga del stack raíz, así que los destinos de las
 * tabs se arman con el nombre `Main` y la pantalla anidada. Devuelve `null`
 * cuando no hay pantalla a la que ir (cola, o un tipo sin id).
 *
 * `search` queda sin destino: la búsqueda mobile guarda el query en estado local
 * de la pantalla y no se puede reconstruir desde acá.
 *
 * @param {{type: string, id: string|number|null, label: string|null}|null} source
 * @returns {{name: string, params?: object}|null}
 */
export function queueSourceTarget(source) {
  if (!source) return null

  switch (source.type) {
    case "playlist":
    case "favorites":
      return source.id == null
        ? null
        : {
            name: "Main",
            params: {
              screen: "Playlists",
              params: { screen: "PlaylistDetail", params: { id: source.id } },
            },
          };
    case "album":
      return source.id == null
        ? null
        : {
            name: "Main",
            params: {
              screen: "Search",
              params: { screen: "AlbumDetail", params: { id: source.id } },
            },
          };
    case "artist":
      return source.id == null
        ? null
        : {
            name: "Main",
            params: {
              screen: "Search",
              params: { screen: "ArtistDetail", params: { id: source.id } },
            },
          };
    case "room":
      return source.id == null
        ? null
        : { name: "RoomDetail", params: { id: source.id } };
    case "recommendation":
      return source.id == null
        ? null
        : { name: "ProfilePublic", params: { userId: source.id } };
    case "mood":
      return { name: "Mood" };
    case "home":
      return { name: "Main", params: { screen: "Home" } };
    default:
      return null;
  }
}
