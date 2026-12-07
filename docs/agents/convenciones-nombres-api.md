Cuándo leer este documento: creas o renombras un componente, hook, context, service o método de service, o defines una ruta `/api`.
Origen: AGENTS.md original §3 y regla 7.

# Convención de nombres

**Componentes:** `PascalCase.jsx`. Un componente = un archivo. Sin lógica de fetch dentro de `components/`; eso vive en `features/` o `services/`.

**Hooks:** `useNombre.js`, camelCase, prefijo `use`.

**Contexts:** `NombreContext.jsx`, PascalCase + sufijo `Context`.

**Services:** `dominioService.js`, camelCase + sufijo `Service`. Un service por recurso de dominio (no por endpoint suelto).

**Métodos dentro de un service:** patrón `verbo + Recurso`:

| Verbo                 | Uso                                          |
| --------------------- | -------------------------------------------- |
| `get`                 | obtener uno por id                           |
| `list`                | obtener colección (con filtros/paginación)   |
| `create`              | crear                                        |
| `update`              | editar                                       |
| `remove`              | eliminar                                     |
| `join` / `leave`      | entrar/salir de sala                         |
| `vote`                | votar (ej. skip)                             |
| `follow` / `unfollow` | seguir/dejar de seguir                       |

Ejemplos: `roomsService.js` → `searchRooms({query,sort,order})`, `getRoomById(id)`, `createRoom(data)`, `joinRoom(code)`, `voteSkip(roomId)`, `appService.js` → `getApkDownloadUrl()`.

Sub-recurso de un recurso: el método va en el service del recurso padre, con el sub-recurso en el nombre. Ej.: `songsService.js` → `getSongLyrics(songId)` (`GET /api/songs/:id/lyrics`), mapeado por `toLyrics`; hook `useSongLyrics(songId)` en `shared/src/features/songs/`.

**Rutas API (REST, backend):** base `/api`, recursos en plural, minúsculas, sin verbos:

```
/api/songs
/api/songs/:id
/api/songs/:id/lyrics
/api/playlists
/api/playlists/:id/songs
/api/rooms
/api/rooms/:id/members/:userId
/api/rooms/:id/skip-votes
/api/users
/api/users/:id/follow
/api/users/:id/recommendations
/api/notifications
/api/app/apk
```

**Query params de búsqueda:** en minúsculas o camelCase (`query`, `page`, `pageSize`, `type`, `filter`). Los enums se validan en el controller y se devuelven con un `code` estable (`SEARCH_TYPE_INVALID`, `SEARCH_FILTER_INVALID`), nunca solo con el mensaje en español.

**Estado global:** un Context por dominio transversal (Player, Auth). Estado de feature específica queda local a esa feature (useState/useReducer dentro de `features/x`).

## Reglas relacionadas

- Toda llamada a red pasa por `services/`, nunca `fetch` directo dentro de un componente.
- Nuevo archivo de servicio → agregar su convención de nombres a este documento (regla 7).