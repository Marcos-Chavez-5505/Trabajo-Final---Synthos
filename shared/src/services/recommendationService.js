// services/recommendationsService.js
import { get } from "./api.js";
import { toSong } from "./songsService.js";

/**
 * Convierte una recomendación cruda del backend a la forma que usa el frontend.
 *
 * El backend devuelve la fila de `content` con `author` y `song` anidados. La
 * canción viene en el shape de Prisma, así que se reusa `toSong` de
 * songsService para no duplicar el mapeo (url → audioUrl, artist.name, etc.).
 */
function toRecommendation(raw) {
	if (!raw) return null;

	return {
		id: raw.id,
		text: raw.text ?? "",
		date: raw.date,
		author: {
			id: raw.author?.id,
			username: raw.author?.username ?? null,
			avatarUrl: raw.author?.pictureUrl ?? null,
		},
		song: toSong(raw.song),
	};
}
/**
 * Recomendaciones visibles en el perfil de `userId`, paginadas.
 *
 * La visibilidad ya la resuelve el backend (B1): dueño ve todas, emisor ve
 * solo las suyas en perfil ajeno. El frontend no filtra.
 *
 * @returns {Promise<{ items: object[], page: number, pageSize: number, total: number, totalPages: number }>}
 */
export async function getUserRecommendations(
	userId,
	{ page, pageSize, signal } = {},
) {
	const data = await get(`/users/${userId}/recommendations`, {
		params: { page, pageSize },
		signal,
	});
	const items = (data?.recommendations ?? []).map(toRecommendation);

	return {
		items,
		page: Number(data?.page) || page || 1,
		pageSize: Number(data?.pageSize) || pageSize || 10,
		total: Number.isFinite(Number(data?.total)) ? Number(data.total) : items.length,
		totalPages: Number(data?.totalPages) || 1,
	};
}
