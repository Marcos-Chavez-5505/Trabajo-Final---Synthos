# Contratos de la API

> Alcance: contrato vigente de los endpoints montados en `Backend/src/app.js` (todo bajo `/api`).
> §1–5 documentan en detalle el endpoint de canciones (el primero implementado y verificado);
> §6–10 cubren auth, usuarios y follow, favoritos, playlists y salas; §11 y §12 notificaciones y la descarga del APK.
>
> Lo que todavía no existe (chat de salas, contenidos y refresh de token) se anota en
> `PENDIENTES.md` y `REQUERIMIENTOS-BACKEND.md`.

---

## 0. Forma de los errores

Todo endpoint responde los errores con el mismo cuerpo:

```json
{ "status": "error", "message": "Ese nombre de usuario ya está en uso.", "code": "USERNAME_TAKEN" }
```

- **`code` es un identificador estable** en mayúsculas y con guion bajo (`USERNAME_TAKEN`,
  `IMAGE_TOO_LARGE`, `FOLLOW_REQUIRED`…). Es el contrato con el frontend: la UI traduce por `code`
  (`shared/src/utils/mapError.js`) y **no debería depender del texto**. Cambiar la redacción de un
  mensaje no rompe ninguna pantalla.
- **`message`** es para el humano, siempre en español, y se muestra tal cual cuando el `code` no es
  conocido por la UI.
- **Campos extra:** algunos errores agregan datos al mismo body, como el `errors[]` de
  `POST /auth/register` (`code: "REGISTER_INVALID"`) o el `allowed` de `INVALID_EXPRESSION`.
- Los errores de Prisma viajan con su propio `code` (`P2002`, `P2023`…), ya que son la causa real.
- El status sale de `error.httpStatus`, nunca de `error.code`: si se usara el `code` para el status,
  un string como `P2023` haría revocar `res.status()` y devolvería un 500 en HTML.

---

## 1. Endpoints y qué los consume

| Endpoint | Respuesta | Uso en el frontend |
| --- | --- | --- |
| `GET /api/songs` | `{ songs, nextCursor, hasMore }` | `listSongs()` → `PlayerContext` (cola inicial) y `HomeDesktop` (fila novedades) |
| `GET /api/songs/search` | `{ items, total, page, pageSize, totalPages }` | `searchSongs()` → `SearchSongs` (fila de páginas numeradas). `type=albums` → `listAlbums()` → `/albums` |
| `GET /api/albums/latest` | `{ status, items }` (default 6, máximo 20) | `listLatestAlbums()` → fila de novedades |
| `GET /api/albums/:id` | `{ status, album }` con `artist` y `songs[]` | `getAlbumById()` → `/albums/:id` |
| `GET /api/artists` | `{ items, total, page, pageSize, totalPages }` con `_count.albums` y `_count.songs` | `listArtists()` → `/artistas` (catálogo paginado con `?q=`) |
| `GET /api/artists/new` | `{ items }` (artistas nuevos por `joinDate`) | `listNewArtists()` → fila de novedades |
| `GET /api/artists/:id` | `{ status, artist }` con `albums[]` | `getArtistById()` → `/artistas/:id` |
| `GET /api/songs/:id` | objeto de la canción | `getSongById()` (sin consumidores por ahora) |
| `GET /api/songs/recommendations` | `{ status, songs }` por estado de ánimo | `listSongsByMood(expression)` → `/animo` (TS-20). 400 `EXPRESSION_REQUIRED` / `INVALID_EXPRESSION` |
| `GET /api/songs/:id/lyrics` | `{ text, source, language, isSynced, lines[] }` | `getSongLyrics()` → `useSongLyrics` → letra del reproductor expandido. 404 `SONG_NOT_FOUND` / `LYRICS_NOT_FOUND` |

El frontend mapea el payload crudo a su propia forma en `shared/src/services/songsService.js`
(`url` → `audioUrl`, `artist.name` → `artist`, `songGenres[].genre.name` → `genre`, `album.name` → `album`), así que el backend
no expone campos con nombres pensados para el frontend. Los álbumes y artistas tienen sus propios
mappers en `shared/src/services/albumsService.js` y `artistsService.js`.

`GET /api/songs` sigue con cursor a propósito: alimenta la cola inicial y la fila de novedades, que
consumen los primeros elementos y no necesitan saltar de página.

`GET /api/songs/recommendations?expression=<ánimo>` (TS-20/B9) devuelve canciones aleatorias del catálogo de ese
estado de ánimo, con `200 { status, songs }` o `[]` si no hay, y **400 "Expresión inválida."** si el `expression` no
es un mood del catálogo (`neutral`, `happy`, `sad`, `angry`). El plan lo pedía como `/api/songs/mood`: la ruta real es la canónica.

`GET /api/songs/:id/lyrics` devuelve la letra de una canción:

```json
{
  "text": "Línea uno\nLínea dos",
  "source": "lrclib",
  "language": "en",
  "isSynced": true,
  "lines": [{ "position": 0, "timestampMs": 54990, "text": "Línea uno" }]
}
```

- `isSynced: false` → letra plana: `lines` es `[]` y el texto está en `text`.
- `lines` viene ordenado por `position`; `timestampMs` se compara con `currentTime * 1000` del reproductor.
- **404 `SONG_NOT_FOUND`** si la canción no existe; **404 `LYRICS_NOT_FOUND`** si existe pero no tiene letra
  (el frontend lo trata como "sin letra", no como error).

```bash
curl "http://localhost:3000/api/songs/1/lyrics"
```

---

## 2. `GET /api/songs/search` — offset

### 2.1 Por qué se cambió

El endpoint devolvía `{ items, nextCursor }`, y un cursor no puede expresar la pantalla `/buscar`: esa
vista dibuja una fila de páginas numeradas (`1 2 3 4 …`, con elipsis), permite saltar a cualquier
página y pone el número en la URL (`?page=3`) para que el enlace sea compartible y funcione el botón
"atrás" del browser. Un cursor es un puntero "seguí desde acá", no un índice: no hay forma de pedir
"la página 7".

### 2.2 Contrato

**Request**

```
GET /api/songs/search?query=<texto>&type=<songs|albums>&page=<n>&pageSize=<n>&filter=<all|title|artist|genre>
```

| Param | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `query` | string | `''` | Ausente o vacío = catálogo completo, no error |
| `type` | string | `songs` | `songs` o `albums`. Cualquier otro valor: `400 SEARCH_TYPE_INVALID` |
| `filter` | string | `all` | Solo con `type=songs`: `all`, `title`, `artist` o `genre`. Cualquier otro valor: `400 SEARCH_FILTER_INVALID`. Con `type=albums` no cambia el resultado, pero el enum se valida igual |
| `page` | int ≥ 1 | `1` | 1-based |
| `pageSize` | int ≥ 1 | `10` | El frontend manda `20` (`SEARCH_PAGE_SIZE`); tope duro de `50` |

**Response 200**

```json
{
  "items": [ /* canciones */ ],
  "total": 137,
  "page": 3,
  "pageSize": 10,
  "totalPages": 14
}
```

| Campo | Tipo | Regla |
| --- | --- | --- |
| `items` | array | Máximo `pageSize` elementos |
| `total` | int | **Cantidad total de coincidencias**, no de la página. Es lo que permite dibujar los números |
| `page` | int | La página servida (ver clamping) |
| `pageSize` | int | El `pageSize` efectivamente aplicado, ya acotado |
| `totalPages` | int | `max(1, ceil(total / pageSize))` |

**`type=albums`** devuelve la misma envolvente, pero cada item es un **álbum**: `{ id, name, type, coverUrl,
releaseDate, artist: { id, name, pictureUrl }, _count: { songs } }`. El `query` busca por nombre de álbum o
de su artista. Es lo que consume la pantalla `/albums`.

### 2.3 Reglas de comportamiento

**Orden estable.** `orderBy: { id: "asc" }`. La paginación por offset exige un orden determinista: si
dos canciones cambian de posición entre requests, la página 2 repite o saltea filas.

**Conteo y página en la misma transacción.** `prisma.$transaction([count, findMany])` en
`song.service.js`, para que `total` y `items` describan el mismo estado de la tabla. El `count` es
indispensable: `items.length` no sirve, y sin él no hay forma de saber cuántas páginas hay.

**Clamping de página.** Si `page > totalPages`, se sirve la última con contenido y se devuelve `page`
ya corregido. Como el `skip` del `findMany` se calculó con la página pedida, el caso del clamp
repite la consulta con el `skip` correcto. El frontend lee ese valor y reescribe la URL con `replace`,
para no mostrar un "sin resultados" engañoso. `totalPages` nunca es `0`: con cero resultados es `1`.

**Query vacía es válida.** `?query=` y la ausencia de `query` devuelven el catálogo paginado.

**Filtros de canciones.** Con `type=songs`, `filter` elige contra qué campo(s) se compara el `query`,
siempre con `contains` + `mode: "insensitive"`:

| `filter` | Campo(s) | Resultado |
| --- | --- | --- |
| `all` | título, artista, álbum y género | `OR` de los cuatro (default y comportamiento anterior) |
| `title` | `song.title` | canciones por nombre |
| `artist` | `artist.name` | canciones de un artista |
| `genre` | `songGenres[].genre.name` | canciones de un género |

En la UI, los parámetros de canciones son Todos/Canción/Artista/Género. "Álbumes" (`type=albums`,
entidades álbum) y "Personas" (`/api/users/search`) son las dos búsquedas originales, ubicadas en la
misma fila de píldoras, sin atajos duplicados.

Un `query` vacío sigue devolviendo el catálogo paginado cualquiera sea el filtro. El `filter` no
cambia la envolvente ni la paginación: solo acota el `where` de Prisma.

**`type` validado.** `songs` (default) y `albums`; cualquier otro valor responde `400 SEARCH_TYPE_INVALID`
con su `code`. Antes caía en un 500 por una variable sin definir.

**Payload de canción.** Todas las respuestas de canciones (`/songs`, `/songs/:id`, `/songs/search`,
`/songs/recommendations`) incluyen `album: { id, name }` vía `SONG_INCLUDE`.

### 2.4 Detalle de álbum - `GET /api/albums/:id`

Público, como el resto de canciones.

| Situación | Respuesta |
|---|---|
| Existe | 200 `{ status, album }` |
| Id no numérico | 400 `INVALID_ID` (viene de `getId`) |
| No existe | 404 `ALBUM_NOT_FOUND` |

El `album` trae `artist` y `songs[]`, con cada canción en la misma forma que devuelve el resto de la API
(`songGenres`, `songMoods`, `artist`). Las canciones **no** repiten `album`: ya están dentro de uno, así
que el include no lo agrega y el mapper del frontend las deja en `null`.

**Orden de las pistas:** `orderBy: { id: "asc" }`, porque el esquema no tiene número de track. El seed
guarda las canciones en el orden en que las trae la fuente, pero no está garantizado que sea el orden del
disco. Si alguna vez importa, hace falta una columna de posición.

**Validación tolerante.** `parsePagination` usa `Number.parseInt` y cae al default si el valor no es un
entero ≥ 1; `pageSize` se limita a `MAX_PAGE_SIZE = 50` para que nadie pida la tabla entera. El
controller solo pasa `req.query` al service: la normalización vive en un único lugar.

### 2.5 Artistas — `GET /api/artists` y `GET /api/artists/:id`

Públicos, como canciones y álbumes.

**Listado**

```
GET /api/artists?query=<texto>&page=<n>&pageSize=<n>
```

| Param | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `query` | string | `''` | Filtra por nombre de artista; vacío = catálogo completo |
| `page` | int ≥ 1 | `1` | 1-based |
| `pageSize` | int ≥ 1 | `10` | Tope duro de `50`; el frontend manda `18` |

**Response 200** — misma envolvente que las búsquedas paginadas:

```json
{
  "items": [
    {
      "id": 501273,
      "name": "83Crutch",
      "pictureUrl": "https://usercontent.jamendo.com?type=artist&id=501273&width=300",
      "_count": { "albums": 3, "songs": 3 }
    }
  ],
  "total": 1,
  "page": 1,
  "pageSize": 18,
  "totalPages": 1
}
```

Orden: `name` asc. El `query` usa `contains` con `mode: "insensitive"`. El listado **no** trae los
álbumes: eso queda para el detalle, así la respuesta no crece con el catálogo.

**Detalle**

```
GET /api/artists/:id
```

| Situación | Respuesta |
|---|---|
| Existe | 200 `{ status, artist }` |
| Id no numérico | 400 `INVALID_ID` (viene de `getId`) |
| No existe | 404 `ARTIST_NOT_FOUND` |

El `artist` incluye `_count: { albums, songs }` y `albums[]`, cada álbum con la misma forma del listado
de discos (`artist` y `_count.songs`). Los álbumes se ordenan por `name` asc. El frontend reutiliza
`toAlbum()` y `MiniMediaCard`; el detalle de cada disco sigue siendo `/albums/:id`.

```bash
curl "http://localhost:3000/api/artists?query=crutch&page=1&pageSize=18"
curl "http://localhost:3000/api/artists/501273"
```

---

## 3. Nombres de género en el payload

`SONG_INCLUDE` (`Backend/src/services/song.service.js`) ahora anida la entidad en los joins:

```js
const SONG_INCLUDE = {
  artist: true,
  songGenres: { include: { genre: true } },
  songMoods: { include: { mood: true } },
};
```

Antes `songGenres: true` devolvía solo las filas de unión (`{ idSong, idGenre }`) y el nombre del
género no viajaba, así que las cards de `/home` y `/buscar` salían con la etiqueta vacía. Con el
include anidado, `songsService.toSong()` toma **todos** los `songGenres[].genre.name` en el orden
recibido: los deja en `song.genres` y los une con `" · "` en `song.genre` para la etiqueta de las
cards.

Esto también cierra el desajuste del filtro por género, que siempre buscó sobre `genre.name` pero sin
exponer ese dato en las respuestas.

---

## 4. Bugs corregidos de paso

**`searchSongs` devolvía 500 si faltaba `query`.** El controller hacía `query.trim()` sobre `undefined`
→ `TypeError`. Ahora el service normaliza con `typeof query === "string" ? query.trim() : ""`.

**`Number(cursor)` daba `NaN`.** Irrelevante al pasar a offset, pero el `cursor` ya no se castea en el
controller.

---

## 5. Verificación

### 5.1 Lógica de paginación (sin base de datos)

La paginación se validó con un script temporal que intercepta el `require` de `prismaClient` y lo
sustituye por un catálogo sintético de 137 canciones. Comprobó, entre otras cosas:

- `skip` correcto en la página del medio (`(page - 1) * pageSize`).
- Página fuera de rango → `page` corregido a `totalPages`, con `skip` recalculado y contenido.
- Última página parcial (137 no es múltiplo de 10 → 7 elementos).
- Defaults con `page`/`pageSize` ausentes, `"0"`, `"-5"` y `"abc"`; tope de `pageSize`.
- Recorrer las 14 páginas: 137 ids, sin repetidos, orden ascendente.

Todas pasaron. El script era de un solo uso y se eliminó después.

### 5.2 Con la base de datos

```bash
# 1. Base + backend
cd Backend
docker compose up -d
# copiar .env.example a .env y completar DATABASE_URL y las POSTGRES_*
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run dev

# 2. Contrato: page/total/totalPages consistentes
curl "http://localhost:3000/api/songs/search?query=rock&page=1&pageSize=10"
curl "http://localhost:3000/api/songs/search?query=rock&page=1&pageSize=10&filter=artist"
curl "http://localhost:3000/api/songs/search?query=rock&page=1&pageSize=10&filter=genre"
curl "http://localhost:3000/api/songs/search?query=rock&filter=otro"
#    esperado: 400 SEARCH_FILTER_INVALID con `allowed`
curl "http://localhost:3000/api/songs/search?query=rock&page=999&pageSize=10"
#    esperado: page corregido a la última con contenido, no una lista vacía
curl "http://localhost:3000/api/songs/search?page=1&pageSize=10"
#    esperado: catálogo completo, sin 500

# 3. Frontend
cd Frontend && npm run dev
```

**Migraciones en bases existentes (Prisma 7.10).** Para una base nueva, `npx prisma generate` +
`npx prisma migrate deploy` aplica todas las migraciones; no hace falta `migrate dev`. Si la base ya
tiene `room_kicked` creada a mano o con `db push`, registrar la migración
`20261120095925_add_room_kicked` antes de seguir:

```bash
npx prisma migrate resolve --applied 20261120095925_add_room_kicked
npx prisma migrate deploy
```

Si la base existente no tiene `room_kicked`, alcanza con `npx prisma generate` + `npx prisma migrate deploy`.
**No usar `migrate dev` sobre bases con tablas creadas a mano**: detecta el desfase y propone un reset
que borra los datos. Detalle completo en `Backend/README.md` (§ Base de datos y migraciones).

En el frontend: `/home` muestra novedades con carátula, artista y género; `/buscar` pagina con números;
el reproductor reproduce audio real desde la fila de novedades.

La verificación contra la base real sigue pendiente (no hay `Backend/.env` ni base levantada):
ver `PENDIENTES.md` §5.7.

---

## 6. Auth — `/api/auth` (y `GET /api/health`)

**Auth**: `JWT` = requiere `Authorization: Bearer <jwt>`. Sólo `POST /api/auth/logout` y las rutas
de `me`/`playlists`/`favorites`/follow son privadas; el resto es público.

| Endpoint | Auth | Request | Response |
|---|---|---|---|
| `GET /api/health` | — | — | `{ status: "ok" }` |
| `POST /api/auth/register` | — | body: `email`, `username` (3–50), `password` (≥8, con letra y número) | 201 `{ status, token, user }`. 400 con `errors: []`; 400 si el email o el username ya existen |
| `POST /api/auth/login` | — | body: `email`, `password` | 200 `{ status, token, user }` (sin `passwordHash`). 401 si no coincide |
| `POST /api/auth/logout` | `JWT` | — | 200 `{ status, message }` |

El registro **deja la sesión iniciada**: devuelve token igual que `login`. El JWT lleva
`{ sub, email, username }` y `sub` es el id del usuario. El `user` de register/login trae los mismos
campos que `GET /api/users/me`, incluidos `hostRating` y `hostRatingsCount` (un usuario nuevo sin
calificaciones devuelve `hostRating: 0`, que la UI traduce a "Sin calificaciones").

---

## 7. Usuarios y follow — `/api/users`

| Endpoint | Auth | Request | Response |
|---|---|---|---|
| `GET /search` | opcional | query: `query`, `page`, `pageSize`, `filter` (`username` por defecto o `genre`; otro valor: `400 SEARCH_FILTER_INVALID`) | `{ items, total, page, pageSize, totalPages }`. `items` viene de un `$queryRaw`, así que trae **`picture_url` y `genre_name` en snake_case**; `query` filtra por `username` (`filter=username`) o por el género más escuchado (`filter=genre`, columna `genre_name` de la vista `user_top_genre`), con `ILIKE` sin distinguir mayúsculas, y vacío = todos los usuarios. **Con sesión** (Bearer) cada ítem suma la relación en los **dos sentidos**: `isFollowing` (el que busca ya lo sigue) y `followsMe` (esa persona ya lo sigue a él), resueltos con dos `EXISTS` en la misma query (jamás una consulta por resultado) |
| `GET /me` | `JWT` | — | `user` con `email` y la calificación como anfitrión (`hostRating`, `hostRatingsCount`), o 404 |
| `PATCH /me` | `JWT` | body: `username`, `biography` (hasta 250 caracteres), `pictureUrl` (sólo los presentes) | `user` actualizado, con `hostRating` y `hostRatingsCount` igual que `GET /me`. 400 si el username es inválido o ya está usado, si la biografía supera los 250 caracteres (`BIOGRAPHY_TOO_LONG`), si `pictureUrl` es una data URL (base64) o si no es una URL `http(s)` |
| `POST /me/picture` | `JWT` | `multipart/form-data`, campo `picture`: JPG, PNG o WEBP de hasta 2 MB | `user` actualizado (mismo shape que `PATCH /me`, con `pictureUrl` ya apuntando al CDN y `hostRating`/`hostRatingsCount`). 400 si no llega archivo / el tipo no está permitido / excede 2 MB, 401 sin sesión, 500 si falla la subida |
| `GET /:id` | — | — | `{ id, username, pictureUrl, biography, registrationDate, followerCount, followingCount, hostRating, hostRatingsCount }`. Los contadores salen de un `COUNT`, no de cargar las listas. 404 si no existe, 400 si el id no es un entero |
| `GET /:id/followers` | opcional | query: `page`, `pageSize` (default 10, máximo 50) | `{ status, items: [{ id, username, pictureUrl }], total, page, pageSize, totalPages }`, más reciente primero. Si `page` excede, se devuelve la última. **Con sesión** cada persona suma `isFollowing` y `followsMe` respecto del viewer, igual que `GET /search` |
| `GET /:id/following` | opcional | query: `page`, `pageSize` | ídem |
| `POST /:id/follow` | `JWT` | — | 200 `{ status, message }` (idempotente). 400 si el id es inválido o te seguís a vos mismo; 404 si el usuario no existe |
| `DELETE /:id/follow` | `JWT` | — | 200 `{ status, message }`. 404 si no lo seguías |
| `GET /:id/follow-status` | `JWT` | — | `{ status, viewerFollows, targetFollows, isMutual }`. 400 id inválido, 404 usuario inexistente. **Lo consume `useFollow`**: con un request resuelve los dos sentidos y la mutua |
| `GET /:id/recommendations` | `JWT` | query: `page`, `pageSize` (default 10, máximo 50) | `{ status, recommendations[], page, pageSize, total, totalPages }` de más reciente a más antigua (desempate por `id`), con texto, fecha, canción y emisor. Ver §7.2 |
| `POST /:id/recommendations` | `JWT` | body: `songId`, `text` | 201 `{ status, recommendation }`. 400 si falta o viene vacío el texto o la canción, 404 si el usuario o la canción no existen, **403 si no hay follow mutuo**. Ver §7.2 |

No existe un endpoint `isFollowing` directo para un perfil: el Frontend lo deriva de la lista de
seguidores. La búsqueda (`GET /search`) sí trae la relación completa por resultado cuando hay sesión
(`isFollowing` + `followsMe`, TS-10b); el perfil público sigue sin él.

### 7.2 Recomendaciones entre personas (TS-19)

**Dónde se guarda el destinatario:** en `content_playement` (la tabla que liga contenido con usuario). `content`
guarda autor, texto, fecha y canción; cada recommendation es un `content` + una fila `content_playement` con el
receptor, creada en la misma transacción. No hay campo nuevo en el esquema.

**Visibilidad de `GET /users/:id/recommendations`:** el backend decide según quién pregunta.

| Quién pregunta | Qué ve |
| --- | --- |
| El dueño del perfil | Todas las que recibió, de más reciente a más antigua |
| Alguien que le recomendó | Solo las que él le envió (se filtra por `idAuthor`) |
| Cualquier otro | Lista vacía |

Orden `date: "desc"` con desempate `id: "desc"` para que las páginas sean estables: varias recomendaciones con
la misma fecha no se repiten ni se saltean al cambiar de página. El cliente confía en ese orden
(`useRecommendation` no reordena). La respuesta trae autor y canción en el mismo `include`: no hay llamadas extra.

**Paginación:** `GET /users/:id/recommendations?page=1&pageSize=10`. `page` arranca en 1; `pageSize` usa el
mismo criterio que `GET /users/search` (default 10, máximo 50). La respuesta conserva el arreglo
`recommendations` y suma `page`, `pageSize`, `total` y `totalPages`; `totalPages` es mínimo 1. Una página
fuera de rango devuelve `recommendations: []` con 200, no un error. La consulta usa `count` y `take`/`skip`
de Prisma.

**Regla de envío (`POST /users/:id/recommendations`):** solo con **seguimiento mutuo**. Si seguís a la otra persona
pero ella no te sigue, responde `403`. Es lo que habilita el formulario: la UI lo renderiza solo cuando
`isMutual`.

```bash
curl -X POST localhost:3000/api/users/5/recommendations \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"songId":12,"text":"Esta va con todo lo que estabas escuchando"}'
```

**Contrato:** el plan de sprint 2 lo pedía como `POST /api/recommendations` (sin id en la ruta); quedó con el
destinatario en el path, que es lo que consume `recommendationService`. Las rutas reales son las canónicas.

### 7.1 Foto de perfil (`POST /me/picture`) — TS-21

**Almacenamiento:** ImageKit (servicio en nube; el despliegue es en Vercel y no hay disco). Requiere
`IMAGEKIT_PRIVATE_KEY` en el entorno. Sin esa variable el server **igual arranca** (el cliente de
ImageKit se instancia de forma perezosa, solo cuando alguien sube una foto) y el endpoint responde
500 con un mensaje en español; el resto de la API no se ve afectada.

**Tope de tamaño 2 MB**, aplicado por el middleware de multipart antes de tocar la red externa. El
Frontend recorta y recomprime en el navegador a ≤1 MB (`features/profile/profileImage.js`) porque el
body de una serverless function de Vercel corta ~4,5 MB: una foto de celular de 3-8 MB en base64 no
entraría. `express.json()` quedó con su límite por defecto de 100 KB: la foto ya no viaja en el JSON
del `PATCH`.

**Un archivo por usuario, cero huérfanos:** el upload va con `useUniqueFileName: false` y el nombre es
determinista (`avatars/avatar-<id de usuario>.<ext>`), así que ImageKit reemplaza el archivo del
usuario en sitio y no hay que borrar nada. La URL guardada suma `?v=<timestamp>` porque el nombre no
cambia entre subidas y sin ese query el navegador y la CDN seguirían sirviendo el avatar anterior.
Cambiar de formato (JPG → PNG) deja el archivo viejo en ImageKit hasta que el usuario vuelva a subir
una foto en ese formato.

**`pictureUrl` es una columna de texto:** `PATCH /me` rechaza con 400 cualquier data URL
(`data:image/...;base64,...`). La imagen entra solo por el endpoint multipart.

```bash
TOKEN=$(curl -s -X POST localhost:3000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"host.rock@example.com","password":"Demo1234"}' | jq -r .token)

curl -X POST localhost:3000/api/users/me/picture \
  -H "Authorization: Bearer $TOKEN" \
  -F "picture=@foto.png"

curl -X PATCH localhost:3000/api/users/me \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"pictureUrl":null}'          # quita la foto (el archivo queda en ImageKit)
```

---

## 8. Favoritos — `/api/favorites` (todas `JWT`)

| Endpoint | Request | Response |
|---|---|---|
| `GET /` | — | `{ status, playlist: { id, name } \| null, songs[] }` |
| `GET /songs/ids` | — | `{ status, songIds: number[] }` — es lo que consume el hook de favoritos |
| `POST /songs` | body: `songId` (o `idSong`) | 201 `{ status, favorite: { song, markedDate } }`. 400 id inválido, 404 canción inexistente, 409 ya está en favoritos |
| `DELETE /songs/:songId` | — | 200 `{ status, message }`. 404 si no estaba en favoritos |
| `PUT /order` | body: `songIds: number[]` | 200 `{ status, songIds, merged }`. 400 `INVALID_SONG_IDS` si no es un array de enteros positivos sin repetir. Los ids que no son favoritos del usuario se **ignoran**, no son error |

**Cómo funcionan los favoritos:** no son un estado aparte, sino una playlist con
`type: "favorites"`, que se crea sola (`"Favoritos"`, privada) al agregar el primer favorito. Las
canciones marcadas viven en la tabla `favorite`; `GET /` y `GET /:id` la sintetizan para que el
Frontend la trate como una playlist más. No se puede editar ni borrar (403).

**Orden de los favoritos (feature "Reordenar canciones"):** la tabla `favorite` tiene `position`.
Todas las lecturas de favoritos —`GET /`, `GET /songs/ids`, y las dos ramas de favoritos de
`playlist.service.js`— ordenan por `position, id_song`, nunca por `marked_date`.

- `PUT /order` reescribe las posiciones del usuario autenticado como `0..n-1`; solo toca sus propias
  filas.
- Entre reordenamientos, las posiciones pueden quedar con **huecos o negativas**: solo importa el
  orden relativo. El siguiente `PUT /order` las normaliza.
- Un favorito nuevo entra **primero**: `POST /songs` le asigna `MIN(position) - 1` del usuario, sin
  reescribir las demás filas. Si el usuario no tenía favoritos, arranca en `0`.
- `merged: true` cuando la lista cambió entre que el cliente leyó y envió el orden (alguien agregó o
  quitó un favorito desde otro dispositivo). Las canciones que no venían en `songIds` y siguen siendo
  favoritas se colocan **al principio**, coherente con el alta.

---

## 9. Playlists — `/api/playlists` (todas `JWT`)

| Endpoint | Request | Response |
|---|---|---|
| `GET /` | — | `{ status, playlists[] }` — las que creó **y** las colaborativas donde es miembro, con `creator`, `members` y `songs` ordenadas por posición |
| `GET /:id` | — | `{ status, playlist }`. **404 si no es del creador, no es miembro y no es pública** |
| `POST /` | body: `name` (obligatorio, ≤50), `description`, `isPublic` | 201 `{ status, playlist }` con `creator` y `type: "personal"`. **Toda playlist nace personal**: `type` se ignora si viene |
| `PUT /:id` | body: `name?`, `description?`, `addSongs?`, `removeSongs?` | 200 `{ status, playlist }`. 403 si no es el dueño o si es la de favoritos, 404 si no existe. **`reorder` ya no se acepta** (ver 9.2) |
| `DELETE /:id` | - | 200 `{ status, message }`. 403 si no es el dueño o si es la de favoritos |
| `POST /:id/cover` | `multipart/form-data`, campo `picture`: JPG, PNG o WEBP de hasta 2 MB | 200 `{ status, playlist }` con `coverUrl` apuntando al CDN. 400 `MISSING_PICTURE` / `INVALID_IMAGE_TYPE` / `IMAGE_TOO_LARGE`, 403 `NOT_PLAYLIST_OWNER` o `FAVORITES_LOCKED`, 404 `PLAYLIST_NOT_FOUND` |
| `DELETE /:id/cover` | - | 200 `{ status, playlist }` con `coverUrl: null`. Mismos 403/404. Idempotente |
| `POST /:id/songs` | body: `songId` | 201 `{ status, song }`. 403 `NOT_PLAYLIST_OWNER` (personal ajena) o `NOT_PLAYLIST_MEMBER` (colab sin membresía), 409 si ya estaba |
| `DELETE /:id/songs/:songId` | — | 200 `{ status, message }`. 404 si no estaba, 403 si no sos miembro |
| `PUT /:id/songs/order` | body: `songIds: number[]` | 200 `{ status, songIds, merged }`. 400 `INVALID_SONG_IDS`, 400 `FAVORITES_MANAGED_ELSEWHERE`, 403 `NOT_PLAYLIST_OWNER` / `NOT_PLAYLIST_MEMBER`, 404 `PLAYLIST_NOT_FOUND` (ver 9.2) |
| `POST /:id/invitation` | body: `userId` | 201 `{ status, invitation, converted }`. 400 id inválido / `INVITATION_SELF` / `INVITATION_FAVORITES_LOCKED`, 404 si no existe la playlist o la persona (`INVITATION_USER_NOT_FOUND`), 403 si no es el creador, 409 `PLAYLIST_ALREADY_MEMBER`. `converted: true` si la playlist era `personal` y pasó a `colab` |
| `GET /:id/invitations` | — | `{ status, invitations[] }`. Solo el creador (403 si no) |
| `DELETE /:id/members/:userId` | — | 200 `{ status }`. Solo el creador, 404 si no era miembro, 400 `CANNOT_REMOVE_CREATOR`. Si el creador queda solo, la playlist vuelve a `personal` |
| `GET /invitations` | — | `{ status, invitations[] }` — las **pendientes** recibidas |
| `POST /invitations/:idPlaylist/accept` | — | 201 `{ status, invitation }`. 404 `INVITATION_NOT_FOUND` si no hay pendiente. Si la playlist se había vuelto personal, pasa a `colab` de nuevo |
| `POST /invitations/:idPlaylist/reject` | — | 200 `{ status, invitation }`. 404 `INVITATION_NOT_FOUND`. Si el creador queda solo, la playlist vuelve a `personal` |

Todas las respuestas de playlist incluyen `coverUrl: string | null` (la portada subida; si falta, el frontend cae a la carátula de la primera canción). Las canciones se agregan y quitan con `POST|DELETE /:id/songs`, que son las rutas que aplican los roles;
`PUT /:id` sigue siendo del creador y ya no se usa para tocar canciones. El orden de la lista se cambia
solo con `PUT /:id/songs/order`.

### 9.1 Playlists colaborativas e invitaciones (TS-12/TS-13, backend)

**Toda playlist nace personal.** `POST /` crea con `type = 'personal'` y sin fila en `PlaylistMember` (el dueño se
reconoce por `idCreator`); `type` ya no forma parte del contrato y se ignora si el cliente lo manda. No existen
playlists colaborativas creadas de entrada: se vuelven colaborativas al invitar.

**Permisos (D9):** `PUT /:id` y `DELETE /:id` validan `idCreator !== req.user.sub → 403`. Editar el nombre, borrar la
playlist, invitar y echar son del creador. **Las canciones no**: `POST /:id/songs` y `DELETE /:id/songs/:songId`
dejan que cualquier miembro de una `colab` agregue y quite; en una `personal`, solo el dueño.

**Invitaciones (redefinido el 2026-10-15):** no hay link. La invitación va **a una persona que ya existe**, con estado
pendiente, en la tabla `playlist_invitation` (clave primaria `[id_playlist, id_receiver]`, enum `invitation_status`
con `pendiente | aceptada | rechazada`).

- `POST /:id/invitation` solo para el creador y sobre cualquier playlist propia que no sea la de favoritos
  (`personal` o `colab`). Invitar de nuevo a alguien que ya estaba invitado deja la fila en `pendiente` otra vez
  (D11); si ya es miembro, `409 PLAYLIST_ALREADY_MEMBER`.
- **Invitar convierte la playlist en colaborativa.** Si la playlist era `personal`, la misma transacción hace
  `UPDATE playlist SET type = 'colab'` e inserta la fila `playlist_member` del creador, así que no existe el
  concepto de "miembro de una playlist personal". La respuesta trae `converted: true`. La playlist de
  favoritos queda fuera (`400 INVITATION_FAVORITES_LOCKED`).
- `GET /invitations` lista solo las pendientes del usuario que pregunta; `POST /invitations/:idPlaylist/accept`
  inserta el `PlaylistMember` con rol `colaborator` y marca la invitación en la misma transacción. Si la playlist
  había vuelto a `personal` mientras la invitación seguía pendiente, la aceptación la pasa a `colab` y recrea la
  fila del creador; `reject` la marca como `rechazada`.
- **Reversión a personal.** Cuando no queda ningún miembro además del creador (al echar al último participante o al
  rechazar la última invitación pendiente), `type` vuelve a `personal` y se borran todas las filas de
  `playlist_member`. Las invitaciones pendientes no cuentan como miembros y se conservan: el creador las sigue
  viendo y puede invitarlas de nuevo.
- `DELETE /:id/members/:userId` saca al participante, borra sus invitaciones y aplica la reversión a `personal` si
  el creador quedó solo.
- La columna `Playlist.tokenInvitation` **ya no existe** (migración `drop_token_invitation`): el flujo por token de
  invitación se eliminó por completo. `FRONTEND_URL` no se usaba para eso: quedó solo como origen del CORS de
  Socket.IO en `src/index.js` (default `http://localhost:5173`).

### 9.2 Orden de canciones (feature "Reordenar canciones")

```http
PUT /api/playlists/:id/songs/order
Authorization: Bearer <JWT>
Content-Type: application/json

{ "songIds": [12, 7, 33, 5] }
```

```json
{ "status": "success", "songIds": [12, 7, 33, 5, 41], "merged": true }
```

**Validación.** `songIds` tiene que ser un array (puede estar vacío si la lista está vacía) de enteros
positivos, sin repetidos. Un string numérico, un id `<= 0` o un duplicado devuelven
`400 INVALID_SONG_IDS`. No se valida que los ids existan como canción: los que no están en la lista se
ignoran.

**Permisos (mismos que agregar/quitar canciones).** Playlist `personal`: solo el dueño
(`403 NOT_PLAYLIST_OWNER`). Playlist `colab`: el dueño y cualquier miembro
(`403 NOT_PLAYLIST_MEMBER`). Playlist `favorites`: `400 FAVORITES_MANAGED_ELSEWHERE`, porque el orden de
favoritos va por `PUT /api/favorites/order`. Playlist inexistente: `404 PLAYLIST_NOT_FOUND`. El permiso
se valida **dentro de la transacción**, no antes.

**Fusión.** Los ids enviados que siguen en la lista se conservan en el orden enviado; los que ya no
están se descartan en silencio; las canciones que están en la base y no venían en `songIds` se agregan
**al final**, conservando su orden relativo. `merged: true` cuando hubo que agregar o descartar algo; un
reordenamiento normal devuelve `false`. Nunca se rechaza el request por una alta o baja concurrente.

**Transacción y bloqueo.** `SELECT ... FOR UPDATE` sobre la fila de `playlist`, bloqueo de las filas de
`playlist_song` de esa lista, fusión y escritura en una sola sentencia en lote
(`UPDATE playlist_song ... FROM unnest($1::int[], $2::int[])`). No se hace un `UPDATE` por fila. Al
terminar se relee el orden real y se devuelve en `songIds`: si una alta o baja concurrente cambió el
conjunto, la relectura lo refleja y `merged` pasa a `true`.

**Lecturas.** Toda lectura de `playlist_song` ordena por `position, id_song`
(`PLAYLIST_INCLUDE.songs`, `ROOM_INCLUDE.playlistSource.songs`, `joinRoom` y
`getPlaylistSongsOfRoom`). `position` **no es único**: hay filas con posición repetida en playlists
existentes y no se agrega `UNIQUE`; el desempate por `id_song` es lo que hace el orden determinista.
Reordenar normaliza la lista a `0..n-1`; las listas que nunca se reordenen conservan sus duplicados.

**Cambio incompatible: se retira `reorder` de `PUT /:id`.** El campo `reorder` era una segunda vía de
escritura sobre `position` que se saltaba el bloqueo y la fusión, y podía reintroducir duplicados. Se
elimina del controller y del service. Cualquier cliente que todavía lo mande **no recibe error**: el
campo se ignora y la playlist se actualiza solo con `name`/`description`/`addSongs`/`removeSongs`. La
única forma de cambiar el orden es `PUT /:id/songs/order`.

---

## 10. Salas — `/api/rooms`

| Endpoint | Auth | Request | Response |
|---|---|---|---|
| `GET /` | opcional | query: `query` (texto libre), `sort` = `name` (default, alias `alphabetical`) \| `rating`, `order` = `asc` (default) \| `desc`, `page` = entero ≥ 1 (default `1`) | Envelope `{ items, total, page, pageSize, totalPages }`. `pageSize` es fijo: **12**. Con sesión cada ítem agrega `members`; sin sesión no |
| `GET /mine` | **sí** | query: `query` opcional | La sala activa de la que el usuario es miembro (**0 o 1** por la regla D26), mismas columnas, siempre con `members`. **Incluye las privadas** (a esas se entra con el código) |
| `POST /` | **sí** | body `{ name, description?, playlistId, isPrivate }` | `201` con la sala: `id`, `code`, `name`, `description`, `isPrivate`, `maxCapacity` (**siempre 10**, lo fija el server), `status`, `hostAvgRating`, `viewerHasRated`, `members[]` (id, username, `pictureUrl`, rol), `playlistSource` con sus `songs` en orden por `position`. `409` `ROOM_ALREADY_IN_ROOM` / `ROOM_ALREADY_HOSTING` si ya está en una sala (D26) |
| `POST /join` | **sí** | body `{ code }` | `201` si se unió, `200` si ya era miembro. La misma sala que `POST /`. Si el usuario es **invitado** en otra sala, sale de esa y entra (auto-leave); si es **anfitrión**, `409` `ROOM_ALREADY_HOSTING`. Sirve para públicas y privadas: la privada se entra solo con el código (D27) |
| `GET /:id` | **sí** | — | `200` con la sala (igual que `POST /`, más `viewerHasRated` y `viewerRating`). `403` `ROOM_ACCESS_LOST` si no sos miembro (ver §10.1), `404` `ROOM_CLOSED` si la sala está cerrada, `404` si no existe |
| `POST /:id/leave` | **sí** | — | `204`. Si quien sale es el **anfitrión, la sala se cierra y se borran todas sus membresías** |
| `DELETE /:id` | **sí** | — | `204`. Solo el anfitrión. Cierra la sala, borra las membresías y emite `room:closed` |
| `DELETE /:id/members/:userId` | **sí** | — | `204`. Solo el anfitrión. `400` si se intenta sacar al anfitrión |
| `POST /:id/playback` | **sí** | body `{ action: "play" \| "pause" \| "next" \| "stop" }` | `200 { status, playback }`. **Solo el anfitrión** |
| `GET /:id/playback` | **sí** | — | `200 { status, playback, skipVotes }`. `403` `ROOM_ACCESS_LOST` si no sos miembro |
| `POST /:id/skip-votes` | **sí** | — | `201 { status, skipVotes, approved }`. **403 para el anfitrión**; `403` `ROOM_ACCESS_LOST` si no sos miembro |
| `POST /:id/rating` | **sí** | body `{ rating }` (entero 1–5) | `201 { status, rating }`. Califica al anfitrión (TS-11) |

**Forma de cada ítem de `items`** (columnas explícitas, nunca `room.*`): `id`, `code`,
`name`, `description`, `id_playlist_source`, `is_private`, `max_capacity`, `status`,
`creation_date`, `host_id`, `host_username`, `host_picture_url`, `avg_rating`,
`ratings_count`, `members_count`, `songs_count`, `is_live`, `genres` y, solo con sesión,
`members`. El listado público devuelve **solo las públicas y activas**; las privadas no
aparecen (se entra con `code`, D14/D27) y las cerradas tampoco. `avg_rating` es `numeric`
de Postgres y llega como **string**; cuando el anfitrión no tiene calificaciones el backend
lo coalescea a `0`.

- `members_count`: membresía **persistida** (incluye a la anfitriona). Es la que decide
  “Llena” y el cupo, no la presencia.
- `members`: invitados **presentes** (al menos un socket), **sin la anfitriona**, máximo
  **9**, ordenados por `room_member.join_date`. Cada uno es `{ id, username, avatarUrl }`.
  Puede ser `[]` aunque `members_count` sea mayor. Sin sesión la clave **no viene**; el
  frontend la normaliza a `[]`.
- `host_picture_url`: `User.pictureUrl` del anfitrión, o `null`. La tarjeta usa el avatar
  de respaldo si falta.
- `is_live`: booleano, nunca `undefined`. `true` solo si hay una canción reproduciéndose y
  la anfitriona tiene al menos un socket (o está dentro de la gracia de 60 s). No se
  persiste.
- `genres`: nombres crudos de la base, hasta 3, según las canciones de
  `id_playlist_source`. `[]` si no hay datos. El cliente los traduce/etiqueta y deduplica
  con `mapGenreLabels`.
- `ratings_count`: cantidad de personas distintas que calificaron al anfitrión.

**Orden:** `sort=name` ordena por nombre en el sentido de `order`; `sort=rating` ordena por
`avg_rating DESC` con desempate alfabético. `sort` u `order` inválidos devuelven `400` con
`INVALID_SORT` / `INVALID_ORDER` (`{ allowed: [...] }`).

**Paginación:** el listado público se devuelve en páginas de **12** salas. `page` fuera de
rango se acota a la última página y la respuesta informa la página efectiva; `totalPages`
es al menos `1` (aunque no haya salas).

**Origen de la playlist (D19):** `POST /rooms` acepta **cualquier playlist** a la que el
usuario tenga acceso, sea personal propia o colaborativa de la que participe: no se valida
`type`. Exige que exista (404), que sea suya o sea miembro (403) y que tenga al menos una
canción (400).

### 10.0 Una sola sala activa (D26)

Un usuario puede estar en **una sola sala activa a la vez**, y el anfitrión cuenta como
miembro: no puede administrar una sala y ser invitado en otra. "Estar en una sala" es una
membresía **persistida** en `room_member`, no una pestaña abierta.

- `POST /rooms` y `POST /rooms/join` responden `409`:
  - `ROOM_ALREADY_IN_ROOM` si el usuario es invitado en otra sala;
  - `ROOM_ALREADY_HOSTING` si administra otra sala.
- `POST /rooms/join` con un invitado en otra sala lo **saca de la anterior** y lo mete en la
  nueva (auto-leave). Un anfitrión no se auto-cierra: debe cerrar su sala primero.
- Al cerrar una sala (por `DELETE /rooms/:id` o porque sale el anfitrión) se borran todas sus
  filas de `room_member`: todos quedan libres para otra sala.
- La regla se garantiza en la base con un índice único sobre `room_member(id_user)`.
  `room_member` contiene solo membresías de salas activas; por eso no hace falta un índice
  parcial sobre `room.status`.
- Desconectarse o cerrar la app **no libera** la sala. Un invitado ausente la libera cuando
  el job de inactividad lo expulsa (§10.4); un anfitrión queda bloqueado hasta que cierre la
  sala explícitamente.
- Un `409` de estos **no** es `ROOM_ACCESS_LOST`: el cliente lo muestra como error de la
  acción y no redirige.

### 10.1 Sincronización (WebSocket)

Socket.IO sobre el mismo servidor HTTP. El handshake se autentica con el JWT en
`socket.handshake.auth.token`; sin token o con token inválido la conexión se rechaza. Cada
socket entra solo a su canal `user:<id>`; entrar a una sala es un `join-room` explícito que el
servidor valida contra `room_member` (un no miembro no entra al canal `room:<id>`).

| Evento | Cuándo | Payload |
|---|---|---|
| `joined-room` | Al entrar al canal (también en cada reconexión) | `{ roomId }` |
| `room:playback` | Cada acción de reproducción, y cuando se aprueba un voto de skip | `{ songId, status, positionMs, updatedAt }` |
| `room:members` | Entra o sale alguien, cambia de sala o se expulsa a alguien | `roomMember[]` (filas crudas con `user` anidado) |
| `room:skip-votes` | Cada voto, y al limpiarse la votación | `{ voters: number[], required }` (`required: 0` = ya no hay votación) |
| `room:rating` | Al calificar al anfitrión | `{ roomId, hostId, avgRating }` |
| `room:kicked` | Al expulsado, a su canal personal `user:<id>` (todos sus sockets) | `{ roomId }` |
| `room:expelled` | Al invitado que expulsa el job de inactividad, a su canal `user:<id>` | `{ roomId, reason: "inactivity" }` |
| `room:current-changed` | Al crear o unirse a una sala, al canal `user:<id>` (todos sus sockets) | `{ roomId, previousRoomId }` |
| `room:closed` | Al cerrar la sala, y cuando sale el anfitrión. Se envía a `room:<id>` y al canal `user:<id>` de cada miembro | `{ roomId }` |

Los clientes **solo escuchan**: el estado cambia por REST y el servidor lo emite.

**Pérdida de acceso (`ROOM_ACCESS_LOST`).** Cuando el usuario ya no es miembro de una sala
(lo expulsó el anfitrión, lo sacó el job de inactividad o nunca lo fue), los endpoints que
exigen membresía responden `403` con un `code` estable y un `reason` para el mensaje:

```json
{ "status": "error", "code": "ROOM_ACCESS_LOST", "reason": "inactivity", "message": "No sos miembro de esta sala." }
```

- `reason` puede ser `kicked` (veto persistente en `room_kicked`), `inactivity` (marcador en
  memoria del job, §10.4) o `not_member` (cualquier otro caso). Es **solo para la UI**: no
  cambia la autorización y se pierde al reiniciar el backend (pasa a `not_member`).
- Aplica a `GET /:id`, `GET /:id/playback` y `POST /:id/skip-votes`. Otros `403` (por ejemplo
  una acción exclusiva del anfitrión) **no** llevan este `code`: el cliente los trata como
  errores normales y no redirige.
- Los `409` `ROOM_ALREADY_IN_ROOM` / `ROOM_ALREADY_HOSTING` de §10.0 tampoco son pérdida de
  acceso: son errores de la acción y no redirigen.
- `join-room` responde el mismo contrato por el evento `error` de Socket.IO:
  `{ roomId, code: "ROOM_ACCESS_LOST", reason, message }`. El cliente lo usa al reconectar
  para salir de la sala sin reintentar: saca el `roomId` de los canales pendientes y no
  vuelve a emitir `join-room`.

**Posición de reproducción:** el estado vive **en memoria del proceso**, una sola instancia, y
se pierde si el servidor se reinicia (tras un reinicio, `GET /:id/playback` responde
`stopped`). `positionMs` es la posición congelada en `updatedAt`, que es la **hora del
servidor**: mientras `status === "playing"`, la posición real es
`positionMs + (Date.now() - updatedAt)`. `pause` guarda la posición acumulada antes de
congelarla, así que reanudar no reinicia la canción.

**Votación de skip (D17):** se aprueba con más de la mitad de los miembros que **no** son
anfitrión (`floor(noHost/2) + 1`). Los votos son por canción, se limpian al cambiarla
(incluso si la playlist vuelve a la primera, D18) y `required` se recalcula si alguien sale o
es expulsado. `next` del anfitrión anula la votación en curso.

**Calificación del anfitrión (TS-11):** una por persona y sala, garantizada por la PK
`[idRoom, idRater, idHost]` (el `P2002` se traduce a `409 HOST_ALREADY_RATED`). Solo quien
participa califica y el anfitrión no califica a nadie (`403`). `GET /users/:id`, `GET /users/me`,
`PATCH /users/me`, `POST /users/me/picture` y el `user` de login/register devuelven además
`hostRating` y `hostRatingsCount`, para que el perfil muestre el promedio sin depender de un
`GET /users/me` extra.

### 10.2 Contrato del listado (extendido)

```bash
# Sin sesión: no incluye `members` (no se exponen avatares de invitados).
curl -s "http://localhost:3000/api/rooms?sort=name&order=asc&page=1"

# Con sesión: agrega `members` de los presentes.
curl -s "http://localhost:3000/api/rooms?sort=name&order=asc&page=2" \
  -H "Authorization: Bearer $TOKEN"

# Mis salas (siempre autenticado, incluye privadas y siempre trae `members`).
curl -s "http://localhost:3000/api/rooms/mine" \
  -H "Authorization: Bearer $TOKEN"
```

Envelope del listado:

```json
{
  "items": [],
  "total": 25,
  "page": 1,
  "pageSize": 12,
  "totalPages": 3
}
```

Ítem de `items` (con sesión):

```json
{
  "id": 101,
  "code": "B41877",
  "name": "Rock",
  "description": "Para escuchar sin mirar la pantalla.",
  "id_playlist_source": 12,
  "is_private": false,
  "max_capacity": 10,
  "status": "activa",
  "creation_date": "2026-10-19T20:17:53.988Z",
  "host_id": 17,
  "host_username": "ana_sintoniza",
  "host_picture_url": "https://.../avatar-17.png",
  "avg_rating": "4.3333333333333333",
  "ratings_count": 3,
  "members_count": 4,
  "songs_count": 12,
  "is_live": true,
  "genres": ["rock", "indie", "electronic"],
  "members": [
    { "id": 20, "username": "diego_bajos", "avatarUrl": null }
  ]
}
```

`members` se calcula con la presencia en memoria y se limita a 9; `members_count` sale de
`room_member`. Por eso “Llena” puede aparecer con menos avatares que el cupo: alguien
unido y desconectado ocupa lugar hasta que lo expulsa el job de inactividad.

### 10.3 Lobby y tarjetas en vivo

Canal de Socket.IO `lobby`, solo para sockets autenticados:

| Cliente → servidor | Efecto |
|---|---|
| `join-lobby` | Suma el socket a `lobby` y responde `joined-lobby` |
| `leave-lobby` | Lo saca de `lobby` (el socket sigue abierto) |

Al desconectarse, Socket.IO saca al socket de todas sus salas; el servidor no guarda una
lista propia de miembros del lobby. Al reconectar, el cliente debe volver a emitir
`join-lobby` (y `join-room` para las salas).

| Servidor → lobby | Payload |
|---|---|
| `room:card-updated` | `{ roomId, isLive, membersCount, members, genres }` |
| `room:card-removed` | `{ roomId }` |

- `room:card-updated` se emite con **debounce trailing por sala** (`ROOM_CARD_DEBOUNCE_MS`,
  default 1500): una ráfaga de cambios termina en un único evento. El payload se calcula
  recién al emitir, con las mismas piezas del listado (`is_live`, `members` de presencia
  con tope 9 sin anfitriona, `genres`, `members_count`). Si es idéntico al último emitido
  para esa sala, no se emite.
- `members` y `genres` viajan **crudos** (misma forma que el listado); el cliente los
  mapea con `toRoomCardFields`.
- `room:card-removed` se emite cuando una sala **pública** se cierra. Se emite una vez
  por sala. Las salas privadas o inexistentes nunca estuvieron en el listado y no generan
  eventos.
- **Las salas nuevas no aparecen en vivo**: no se emite un evento de alta. El listado se
  actualiza al recargar o al reconectar (el cliente vuelve a pedir el listado).
- Disparadores: presencia, invalidación de géneros, cambios de `isLive` (play/pausa/stop/
  skip/pausa automática), join/leave/expulsión manual, expulsión por inactividad y cierre.

### 10.4 Presencia, pausa de la anfitriona y expulsión

- **Presente** = el usuario tiene al menos un socket en `room:<id>`. Se deduplica por
  `userId`: dos pestañas cuentan una sola vez.
- **Gracia de reconexión:** al irse el último socket, el usuario sigue presente
  `ROOM_PRESENCE_GRACE_MS` (default 60 s). Si vuelve antes, se cancela la salida.
- **Pausa por anfitriona ausente:** si la anfitriona se queda sin sockets, la sala se pausa
  `ROOM_HOST_OFFLINE_PAUSE_MS` después (default 2 min), independientemente de la gracia.
  Se conserva la posición calculada desde `updatedAt` y se emite `room:playback` a
  `room:<id>`. Si reconecta antes, no se pausa.
- **Expulsión por inactividad:** un job cada `ROOM_INACTIVITY_JOB_INTERVAL_MS` (default
  60 s) revisa las salas no cerradas que llevan `ROOM_INACTIVE_EXPEL_MS` (default 30 min)
  sin estar LIVE y borra la membresía de los invitados **no presentes**.
- **La anfitriona nunca se expulsa**, esté conectada o no y sin importar cuánto tiempo
  lleve la sala OFF. La sala tampoco se cierra: las salas son persistentes por diseño.
- La expulsión borra **solo** `room_member`; no inserta en `room_kicked` (el expulsado por
  inactividad puede volver con el código) y emite `room:members` + `room:card-updated`.
- Después de borrar la membresía, el job deja un **marcador en memoria** por
  `(sala, usuario)` con TTL `ROOM_EXPULSION_MARKER_TTL_MS` y emite `room:expelled` al canal
  `user:<id>`. Sirve para que el `reason` del `403`/`join-room` sea `inactivity` y no
  `not_member`. `joinRoom` y la salida voluntaria borran el marcador (los que se van solos no
  quedan etiquetados). Las entradas vencidas se limpian en cada pasada del job.
- Como el job solo expulsa a invitados **sin sockets**, el evento `room:expelled` casi nunca
  llega en vivo: el cliente se entera al reconectar (`join-room`) o al volver a pedir la sala
  (`403`). El evento existe para el caso en que el socket siga vivo (por ejemplo, una
  expulsión forzada desde otra instancia).

### 10.5 Variables de entorno

| Variable | Default | Qué controla |
|---|---|---|
| `ROOM_PRESENCE_GRACE_MS` | `60000` | Gracia de presencia tras el último socket |
| `ROOM_HOST_OFFLINE_PAUSE_MS` | `120000` | Pausa automática sin sockets de la anfitriona |
| `ROOM_INACTIVE_EXPEL_MS` | `1800000` | Tiempo OFF antes de expulsar invitados ausentes |
| `ROOM_INACTIVITY_JOB_INTERVAL_MS` | `60000` | Frecuencia del job de expulsión |
| `ROOM_GENRES_CACHE_TTL_MS` | `300000` | TTL de la caché de géneros por sala |
| `ROOM_CARD_DEBOUNCE_MS` | `1500` | Debounce de `room:card-updated` por sala |
| `ROOM_EXPULSION_MARKER_TTL_MS` | `86400000` | TTL del marcador en memoria de expulsión por inactividad (`0` lo desactiva) |

Todas se documentan en `Backend/.env.example`. Vacías = default.

### 10.6 Estado en vivo: memoria y backend persistente

`isLive`, la reproducción, la presencia, el `offlineSince`, la caché de géneros, los
debounces y los marcadores de expulsión por inactividad viven **en memoria del proceso**. Al
reiniciar el servidor:

- las salas quedan OFF hasta que la anfitriona vuelva a dar play con su socket conectado;
- la caché de géneros se recalcula desde la playlist en la siguiente lectura;
- el conteo de inactividad se reanuda de forma perezosa;
- el `reason` de las expulsiones por inactividad pasa a `not_member`.

Por eso esta funcionalidad **exige un backend Node persistente** (no serverless): si el
proceso se recicla en cada request, no hay continuidad de sockets ni de estado.

La caché de géneros se invalida al agregar o quitar canciones por
`POST /api/playlists/:id/songs` y `DELETE /api/playlists/:id/songs/:songId` (y afecta a
todas las salas que usan esa playlist). No se invalida si se borra una canción del
catálogo o se renombra un género: eso se corrige al vencer `ROOM_GENRES_CACHE_TTL_MS`.

---

## 11. Notificaciones — `/api/notifications` (todas `JWT`)

| Endpoint | Request | Response |
|---|---|---|
| `GET /` | `?page=&pageSize=` (default 20) | `{ status, notifications[], page, pageSize, total, totalPages, unreadCount }`, orden `createdAt desc, id desc` |
| `PATCH /:id/read` | — | 200 `{ status, notification, unreadCount }`. Idempotente. 400 `INVALID_ID`, 404 `NOTIFICATION_NOT_FOUND` si no existe o no es del usuario |
| `PATCH /read-all` | — | 200 `{ status, unreadCount: 0 }` |

Cada notificación se serializa así (los bloques ausentes van en `null`):

```json
{
  "id": 12,
  "type": "follow",
  "isRead": false,
  "createdAt": "2026-12-07T12:00:00.000Z",
  "actor": { "id": 3, "username": "ana", "avatarUrl": "https://..." },
  "song": { "id": 5, "title": "Canción", "artist": "Artista", "coverUrl": "https://..." },
  "playlist": { "id": 8, "name": "Mi playlist" }
}
```

`type` ∈ `follow | recommendation | playlist_invitation`. El destinatario se elige con
`idUser`; el emisor va en `idActor`.

**Tiempo real:** el socket autenticado entra a `user:<id>` y recibe `notification:new`
(payload completo), `notification:read` y `notification:read-all` (`{ unreadCount }`).
Si el usuario no está conectado, la notificación queda en la base y se lee por REST.

---

## 12. Descarga del APK — `GET /api/app/apk` (público)

Redirige **302** al artefacto del último build `finished` de Android en EAS
(`artifacts.android.buildUrl`). El resultado se cachea **5 minutos** en memoria y las
peticiones concurrentes comparten la misma consulta.

| Caso | Respuesta |
|---|---|
| Hay build | `302` con `Location` al APK |
| No hay builds | `404 { status: "error", message: "No hay builds disponibles.", code: "APK_NOT_FOUND" }` |
| EAS falla o falta el token | `500 { status: "error", message: "No se pudo obtener el APK.", code: "APK_DOWNLOAD_UNAVAILABLE" }` |

Variables: `SYNTHOS_DOWNLOAD_TOKEN` (access token de Expo con acceso al proyecto; se mapea a
`EXPO_TOKEN` al invocar `eas-cli`) y `SYNTHOS_EAS_PROJECT_DIR` (default `<raíz>/mobile`, porque
`eas build:list` resuelve el proyecto por el `app.json` del cwd).

```bash
curl -i "http://localhost:3000/api/app/apk"
```

La web no hace `fetch`: `appService.getApkDownloadUrl()` devuelve la URL para un `<a href>`,
porque seguir el redirect fuera del origen fallaría por CORS.
