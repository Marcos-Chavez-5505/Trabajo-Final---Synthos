import { get } from "./api.js";

// Contrato de la API real (ver docs/ESPECIFICACIONES-BACKEND.md):
//   GET /api/songs             -> { songs, nextCursor, hasMore }
//   GET /api/songs/search      -> { items, total, page, pageSize, totalPages }
//   GET /api/songs/:id         -> song
//
// La forma que consume la app (title, artist como string, audioUrl, coverUrl,
// genre, album) es un contrato del frontend: el backend devuelve la fila cruda de
// Prisma. El mapeo vive acá y no en los componentes, para que la app no dependa
// de cómo viene armado el payload (reglas 5 y 6 de AGENTS.md).

const SONGS_PATH = "/songs";

// Tamaño de página para búsquedas. Con backend real pasa a ser el `pageSize` de
// la query, que es lo que el endpoint espera.
export const SEARCH_PAGE_SIZE = 20;

// Filtros del proceso de canciones. Deben coincidir con `SONG_SEARCH_FILTERS`
// del backend (`Backend/src/services/song.service.js`).
export const SONG_SEARCH_FILTERS = ["all", "title", "artist", "genre"];
export const DEFAULT_SONG_SEARCH_FILTER = "all";
export const SONG_SEARCH_FILTER_LABELS = {
	all: "Todos",
	title: "Canción",
	artist: "Artista",
	genre: "Género",
};

/**
 * Convierte una canción del backend a la forma que usa la app.
 *
 * Diferencias que se traducen acá:
 * - `url` → `audioUrl`: el <audio> del PlayerContext lee `audioUrl`.
 * - `artist` viene anidado (`{ id, name }`) y la app lo usa como string suelto en
 *   las cards y el reproductor.
 * - `coverUrl`, `duration` y `releaseDate` tienen el mismo nombre, pero `duration`
 *   puede venir `null` y el reproductor lo usa como número.
 * - `genres` conserva todos los nombres de `songGenres[].genre.name` en el orden
 *   que vienen; `genre` los une con " · " para la etiqueta de las cards. Si una
 *   canción no tiene género, `genres` es `[]` y `genre` es `null`.
 * - `album` viene anidado (`{ id, name }`) y la app lo usa como string suelto, igual
 *   que `artist`: `PlayerBar` lo lee como `alt` de la carátula y la búsqueda ya
 *   filtra por nombre de álbum. El detalle de un álbum no lo incluye (allí la
 *   canción no necesita repetirlo), así que cae en `null`.
 * - `source` no existe en el esquema: es la línea "Reproduciéndose desde", que se
 *   oculta si no viene.
 */
export function toSong(raw) {
	if (!raw) return null;

	const genres = (raw.songGenres ?? [])
		.map((entry) => entry.genre?.name)
		.filter(Boolean);

	return {
		id: raw.id,
		title: raw.title,
		artist: raw.artist?.name ?? null,
		album: raw.album?.name ?? null,
		genre: genres.length ? genres.join(" · ") : null,
		genres,
		duration: raw.duration ?? 0,
		audioUrl: raw.url,
		coverUrl: raw.coverUrl ?? null,
		source: null,
	};
}

/**
 * Catálogo de canciones.
 *
 * El endpoint pagina por cursor, así que devuelve solo la primera tanda
 * (LIMIT 10 en el backend). Alcanza para la fila de novedades del Home y para la
 * cola inicial del reproductor.
 *
 * @returns {Promise<object[]>} Canciones mapeadas a la forma del frontend.
 */
export async function listSongs({ signal } = {}) {
	const data = await get(SONGS_PATH, { signal });

	return (data?.songs ?? []).map(toSong);
}

/**
 * Una canción por id.
 *
 * @param {number|string} id Id de la canción.
 * @param {AbortSignal} [signal]
 * @returns {Promise<object|null>} La canción mapeada, o `null` si no existe.
 * @throws {ApiError} 404 si el backend no la encuentra.
 */
export async function getSongById(id, { signal } = {}) {
	const data = await get(`${SONGS_PATH}/${id}`, { signal });

	return toSong(data);
}

export function toLyrics(raw) {
	if (!raw) return null;

	const lines = (raw.lines ?? []).map((line) => ({
		timeMs: line.timestampMs,
		text: line.text,
	}));

	return {
		text: raw.text ?? null,
		isSynced: Boolean(raw.isSynced) && lines.length > 0,
		source: raw.source ?? null,
		lines,
	};
}

export async function getSongLyrics(songId, { signal } = {}) {
	const data = await get(`${SONGS_PATH}/${songId}/lyrics`, { signal });

	return toLyrics(data);
}

function prioritizeGenres(song, term, filter) {
	if (!term || song.genres.length < 2) return song;
	if (filter !== "all" && filter !== "genre") return song;

	const needle = term.toLocaleLowerCase();
	const matches = (name) => (name.toLocaleLowerCase().includes(needle) ? 1 : 0);
	const genres = [...song.genres].sort((a, b) => matches(b) - matches(a));

	return { ...song, genres, genre: genres.join(" · ") };
}

/**
 * Busca canciones por título, artista, género o álbum, paginadas por número de página.
 *
 * El mismo endpoint sirve para los álbumes con `type=albums`; esa variante la
 * consume `albumsService`, que tiene su propio mapper.
 *
 * @param {string} query Texto a buscar. Vacío devuelve el catálogo paginado.
 * @param {number} [page] Página 1-based.
 * @param {number} [pageSize]
 * @param {{signal?: AbortSignal, filter?: string}} [options] `filter` es uno de
 *   `SONG_SEARCH_FILTERS`; `all` mantiene la búsqueda por los cuatro campos.
 * @returns {Promise<{items: object[], total: number, page: number, pageSize: number, totalPages: number}>}
 */
export async function searchSongs(
	query,
	page = 1,
	pageSize = SEARCH_PAGE_SIZE,
	{ signal, filter = DEFAULT_SONG_SEARCH_FILTER } = {},
) {
	const term = String(query ?? "").trim();

	const data = await get(`${SONGS_PATH}/search`, {
		params: { query: term, page, pageSize, filter },
		signal,
	});

	return {
		items: (data?.items ?? []).map((raw) => prioritizeGenres(toSong(raw), term, filter)),
		total: data?.total ?? 0,
		page: data?.page ?? page,
		pageSize: data?.pageSize ?? pageSize,
		totalPages: data?.totalPages ?? 1,
	};
}

/**
 * Canciones para un estado de ánimo (TS-20, `GET /songs/recommendations`).
 *
 * El endpoint no pagina: devuelve hasta 20 canciones al azar del catálogo de ese
 * ánimo, o una lista vacía si no hay ninguna.
 *
 * @param {string} expression Uno de `MOODS`; el backend responde 400 con
 *   `INVALID_EXPRESSION` si no es un estado del catálogo.
 * @param {{signal?: AbortSignal}} [options]
 * @returns {Promise<object[]>} Canciones ya mapeadas con `toSong`.
 */
export async function listSongsByMood(expression, { signal } = {}) {
	const data = await get(`${SONGS_PATH}/recommendations`, {
		params: { expression },
		signal,
	});

	return (data?.songs ?? []).map(toSong);
}
