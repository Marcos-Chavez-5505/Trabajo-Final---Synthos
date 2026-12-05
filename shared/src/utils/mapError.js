/**
 * Traducción de errores de la API a texto que se muestra en la pantalla.
 *
 * El backend responde `{ status, message, code }`: `code` es un identificador
 * estable (ver `utils/errors.js` en el backend) y `message` es el texto en
 * español de ese momento. Se mapea **por `code`** y el `message` queda como
 * último recurso: si el backend cambia la redacción, la pantalla no se rompe.
 * Un `code` desconocido cae en el mensaje del servidor solo si es legible:
 * los textos técnicos y los fallos de red se reemplazan por uno genérico.
 */

import { TOAST_COPY } from "../toast/catalog.js";

const NETWORK_ERROR =
	/failed to fetch|network ?error|network request failed|load failed|timeout|timed out/i;

const TECHNICAL_ERROR =
	/prisma|sql|stack|undefined|\bnull\b|boolean|TypeError|Cannot read|is not a function|at .+\(.+:\d+:\d+\)|^Error \d{3}\.?$/i;

function readableMessage(message) {
	return message && !TECHNICAL_ERROR.test(message) ? message : null;
}

const BY_CODE = {
	// Sesión y registro
	INVALID_CREDENTIALS: "Revisá tu email y tu contraseña.",
	REGISTER_INVALID: "Revisá los datos del formulario.",
	EMAIL_TAKEN: "Ese email ya está registrado.",
	USERNAME_TAKEN: "Ese nombre de usuario ya está en uso.",
	USERNAME_LENGTH: "El nombre de usuario tiene que tener entre 3 y 50 caracteres.",

	// Perfil y foto
	USER_NOT_FOUND: "No encontramos ese usuario.",
	BIOGRAPHY_TOO_LONG: "La biografía no puede superar los 250 caracteres.",
	PICTURE_URL_NOT_ALLOWED: "La foto no se manda como texto: se sube como archivo.",
	PICTURE_URL_INVALID: "La dirección de la foto no es válida.",
	MISSING_PICTURE: "No se recibió ninguna imagen.",
	INVALID_IMAGE_TYPE: "La foto tiene que ser JPG, PNG o WEBP.",
	IMAGE_TOO_LARGE: "La foto es demasiado grande (máximo 2 MB).",
	PICTURE_FIELD_INVALID: "No se pudo leer el archivo de la foto.",
	PICTURE_COUNT_INVALID: "Solo se puede subir una imagen a la vez.",
	PICTURE_PARSE_ERROR: "No se pudo procesar el archivo enviado.",
	IMAGEKIT_NOT_CONFIGURED: "Las fotos no están disponibles en este momento.",
	IMAGE_UPLOAD_FAILED: "No se pudo guardar la foto. Probá de nuevo.",

	// Canciones
	SONG_NOT_FOUND: "Esa canción no existe.",
	INVALID_SONG_ID: "La canción no es válida.",
	INVALID_SONG_IDS: "Las canciones seleccionadas no son válidas.",
	INVALID_EXPRESSION: "Ese estado de ánimo no existe.",
	EXPRESSION_REQUIRED: "Falta el estado de ánimo.",
	ARTIST_NOT_FOUND: "No encontramos ese artista.",
	ALBUM_NOT_FOUND: "No encontramos ese álbum.",

	// Seguimiento y recomendaciones
	FOLLOW_REQUIRED:
		"Solo podés recomendar a personas con las que tenés follow mutuo (vos los seguís y ellos te siguen).",
	FOLLOW_SELF: "No podés seguirte a vos mismo.",
	NOT_FOLLOWING: "No seguías a esa persona.",
	RECOMMENDATION_SELF: "No podés recomendarte a vos mismo.",
	RECOMMENDATION_TEXT_REQUIRED: "Escribí por qué le recomendás esa canción.",
	RECOMMENDATION_SONG_REQUIRED: "Elegí una canción para recomendar.",
	RECOMMENDATION_TEXT_TOO_LONG: "El texto es demasiado largo.",

	// Favoritos
	FAVORITE_ALREADY_EXISTS: "Esa canción ya está en favoritos.",
	FAVORITE_NOT_FOUND: "Esa canción no estaba en favoritos.",

	// Playlists
	PLAYLIST_NOT_FOUND: "Esa playlist no existe.",
	PLAYLIST_NAME_REQUIRED: "Poné un nombre para la playlist.",
	PLAYLIST_NAME_TOO_LONG: "El nombre no puede superar los 50 caracteres.",
	PLAYLIST_TYPE_INVALID: "Ese tipo de playlist no existe.",
	NOT_PLAYLIST_OWNER: "Esa playlist no es tuya.",
	NOT_PLAYLIST_MEMBER: "No sos participante de esta playlist.",
	NOT_PLAYLIST_CREATOR: "Solo el creador puede hacer eso.",
	FAVORITES_LOCKED: "La playlist de favoritos no se puede modificar así.",
	FAVORITES_MANAGED_ELSEWHERE: "Los favoritos se gestionan desde su propia sección.",
	SONG_ALREADY_IN_PLAYLIST: "Esa canción ya estaba en la playlist.",
	SONG_NOT_IN_PLAYLIST: "Esa canción no estaba en la playlist.",
	SONG_ID_REQUIRED: "Falta la canción.",
	PLAYLIST_ALREADY_MEMBER: "Esa persona ya participa de la playlist.",
	PLAYLIST_MEMBER_NOT_FOUND: "Esa persona no participa de la playlist.",
	CANNOT_REMOVE_CREATOR: "No podés echarte de tu propia playlist.",

	// Invitaciones
	INVITATION_FAVORITES_LOCKED: "No podés invitar a la playlist de favoritos.",
	INVITATION_RECEIVER_REQUIRED: "Elegí a quién invitar.",
	INVITATION_USER_NOT_FOUND: "No encontramos a esa persona.",
	INVITATION_SELF: "No podés invitarte a vos mismo.",
	INVITATION_NOT_FOUND: "No tenés una invitación pendiente para esa playlist.",

	// Salas
	ROOM_NOT_FOUND: "No encontramos esa sala.",
	ROOM_HOST_NOT_FOUND: "Esa sala no tiene anfitrión.",
	ROOM_CLOSED: "Esa sala está cerrada.",
	ROOM_FULL: "La sala está llena.",
	ROOM_CODE_REQUIRED: "Escribí el código de la sala.",
	ROOM_CODE_NOT_FOUND: "No hay ninguna sala con ese código.",
	ROOM_NOT_MEMBER: "No sos miembro de esta sala.",
    ROOM_KICKED: "Te expulsaron de esta sala. No podés volver a entrar.",
	ROOM_ACCESS_LOST: "Ya no tenés acceso a esta sala.",
	ROOM_ALREADY_MEMBER: "Ya sos parte de esta sala.",
	ROOM_ALREADY_IN_ROOM: "Ya estás en otra sala. Salí de esa para entrar a esta.",
	ROOM_ALREADY_HOSTING:
		"Estás administrando una sala. Cerrala para entrar o crear otra.",
	NOT_ROOM_HOST: "Solo el anfitrión puede hacer eso.",
	CANNOT_REMOVE_HOST: "El anfitrión no puede eliminarse a sí mismo.",
	INVALID_PLAYBACK_ACTION: "Esa acción de reproducción no existe.",
	INVALID_ROOM_NAME: "Poné un nombre para la sala.",
	INVALID_ROOM_PLAYLIST: "Elegí una playlist con canciones.",
	INVALID_RATING: "Esa calificación no es válida.",
	SKIP_ALREADY_VOTED: "Ya votaste para saltar esta canción.",
	SKIP_NO_SONG: "No hay ninguna canción sonando.",
	CANNOT_RATE_HOST: "El anfitrión no puede calificar a nadie.",
	RATER_NOT_IN_ROOM: "Solo podés calificar dentro de una sala de la que participás.",
	HOST_ALREADY_RATED: "Ya calificaste al anfitrión de esta sala.",

	// Genéricos de validación
	INVALID_ID: "Ese identificador no es válido.",
	INVALID_QUERY: "La búsqueda no puede ir vacía.",
	INVALID_SORT: "Ese criterio de orden no existe.",
	INVALID_ORDER: "Ese sentido de orden no existe.",
	REGISTRATION_INVITE_ONLY: "Necesitás una invitación para entrar.",
};

const BY_STATUS = {
	401: "Necesitás iniciar sesión.",
	403: "No tenés permiso para hacer eso.",
	404: "No encontramos lo que buscabas.",
	409: "Eso choca con el estado actual. Recargá e intentá de nuevo.",
	422: "Revisá los datos enviados.",
	429: "Hiciste demasiados intentos. Esperá un momento y probá de nuevo.",
	500: "El servidor tuvo un problema. Probá de nuevo en un momento.",
	502: "El servidor no está disponible. Probá de nuevo en un momento.",
	503: "El servidor no está disponible. Probá de nuevo en un momento.",
	504: "El servidor tardó demasiado en responder. Probá de nuevo.",
};

/**
 * @param {unknown} cause Error thrown por `services/api.js` (`ApiError`), o
 *   cualquier otro con `status`/`code`/`message`.
 * @param {string} [fallback] Texto cuando no hay nada mejor.
 * @returns {string} Mensaje para la UI.
 */
export function mapApiError(cause, fallback = "Algo salió mal. Probá de nuevo.") {
	const code = cause?.code;

	if (code && BY_CODE[code]) {
		return BY_CODE[code];
	}

	if (!cause?.status && NETWORK_ERROR.test(cause?.message ?? "")) {
		return TOAST_COPY.networkError;
	}

	if (cause?.status === 400) {
		return readableMessage(cause?.message) ?? "Revisá los datos enviados.";
	}

	if (cause?.status && BY_STATUS[cause.status]) {
		return BY_STATUS[cause.status];
	}

	if (cause?.status >= 500) {
		return BY_STATUS[500];
	}

	return readableMessage(cause?.message) ?? fallback;
}