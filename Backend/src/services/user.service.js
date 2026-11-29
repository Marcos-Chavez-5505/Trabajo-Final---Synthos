const prisma = require("../prisma/prismaClient");
const { Prisma } = require("@prisma/client");
const { httpError } = require("../utils/errors");
const { isBase64DataUrl, uploadAvatar } = require("./image.service");

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 50;
// Debe coincidir con MAX_BIO de shared/src/constants/profile.js.
const MAX_BIO_LENGTH = 250;

const PUBLIC_USER_SELECT = {
	id: true,
	username: true,
	pictureUrl: true,
	biography: true,
	registrationDate: true,
};

const ME_USER_SELECT = {
	id: true,
	email: true,
	username: true,
	pictureUrl: true,
	biography: true,
	registrationDate: true,
};

const FOLLOW_USER_PREVIEW_SELECT = {
	id: true,
	username: true,
	pictureUrl: true,
};

async function getTopGenreByUser(userId) {
	return prisma.userTopGenre.findUnique({
		where: { idUser: userId },
	});
}

function toPage(value, fallback) {
	const parsed = Number.parseInt(value, 10);
	return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function toPageSize(value) {
	return Math.min(toPage(value, DEFAULT_PAGE_SIZE), MAX_PAGE_SIZE);
}

async function searchUsers(query, page, pageSize, viewerId) {
	const term = typeof query === "string" ? query.trim() : "";
	const currentPage = toPage(page, 1);
	const size = toPageSize(pageSize);
	const offset = (currentPage - 1) * size;

	const filter = term
		? Prisma.sql`WHERE ("user".username ILIKE ${`%${term}%`} OR user_top_genre.genre_name ILIKE ${`%${term}%`})`
		: Prisma.empty;

	const followIndicators = viewerId
		? Prisma.sql`, EXISTS (
			SELECT 1 FROM "follow"
			WHERE "follow".follower_id = ${viewerId}
			  AND "follow".followed_id = "user".id
		) AS "isFollowing",
		EXISTS (
			SELECT 1 FROM "follow"
			WHERE "follow".follower_id = "user".id
			  AND "follow".followed_id = ${viewerId}
		) AS "followsMe"`
		: Prisma.empty;

	const items = await prisma.$queryRaw`
		SELECT
			"user".id,
			"user".username,
			"user".picture_url,
			"user".biography,
			user_top_genre.genre_name${followIndicators}
		FROM "user"
		LEFT JOIN user_top_genre ON user_top_genre.id_user = "user".id
		${filter}
		ORDER BY "user".id ASC
		LIMIT ${size} OFFSET ${offset}
	`;

	const countRows = await prisma.$queryRaw`
		SELECT COUNT(*)::int AS total
		FROM "user"
		LEFT JOIN user_top_genre ON user_top_genre.id_user = "user".id
		${filter}
	`;

	const total = countRows[0]?.total ?? 0;
	const totalPages = Math.max(1, Math.ceil(total / size));

	return { items, total, page: currentPage, pageSize: size, totalPages };
}

/**
 * Calificación promedio como anfitrión de salas (TS-11).
 *
 * El promedio sale de la vista `host_avg_rating` y el conteo de `host_rating`.
 * Un anfitrión sin calificaciones devuelve 0, que es lo que la UI traduce a
 * "Sin calificaciones".
 */
async function getHostRatingSummary(userId) {
	const [avgRows, ratingsCount] = await Promise.all([
		prisma.$queryRaw`SELECT avg_rating FROM host_avg_rating WHERE id_host = ${userId}`,
		prisma.hostRating.count({ where: { idHost: userId } }),
	]);

	return {
		hostRating: avgRows.length ? Number(avgRows[0].avg_rating) : 0,
		hostRatingsCount: ratingsCount,
	};
}

async function getUserById(id) {
	const user = await prisma.user.findUnique({
		where: { id },
		select: {
			...PUBLIC_USER_SELECT,
			followers: {
				select: { follower: { select: FOLLOW_USER_PREVIEW_SELECT } },
			},
			following: {
				select: { followed: { select: FOLLOW_USER_PREVIEW_SELECT } },
			},
		},
	});

	if (!user) return null;

	const followers = user.followers.map((f) => f.follower);
	const following = user.following.map((f) => f.followed);

	return {
		...user,
		followers,
		following,
		followerCount: followers.length,
		followingCount: following.length,
		...(await getHostRatingSummary(id)),
	};
}

async function getMe(id) {
	const user = await prisma.user.findUnique({
		where: { id },
		select: ME_USER_SELECT,
	});

	if (!user) return null;

	return { ...user, ...(await getHostRatingSummary(id)) };
}

async function updateUser(id, { username, biography, pictureUrl }) {
	const data = {};

	if (username !== undefined) {
		const value = String(username).trim();

		if (value.length < 3 || value.length > 50) {
			throw httpError(
				400,
				"El username debe tener entre 3 y 50 caracteres.",
				"USERNAME_LENGTH",
			);
		}

		const taken = await prisma.user.findFirst({
			where: { username: value, NOT: { id } },
			select: { id: true },
		});

		if (taken) {
			throw httpError(
				400,
				"Ese nombre de usuario ya está en uso.",
				"USERNAME_TAKEN",
			);
		}

		data.username = value;
	}

	if (biography !== undefined) {
		if (biography !== null && String(biography).length > MAX_BIO_LENGTH) {
			throw httpError(
				400,
				`La biografía no puede superar los ${MAX_BIO_LENGTH} caracteres.`,
				"BIOGRAPHY_TOO_LONG",
			);
		}

		data.biography = biography === null ? null : String(biography);
	}

	if (pictureUrl !== undefined) {
		if (pictureUrl === null) {
			data.pictureUrl = null;
		} else {
			const value = String(pictureUrl).trim();

			if (isBase64DataUrl(value)) {
				throw httpError(
					400,
					"La foto se sube en POST /api/users/me/picture; acá solo se acepta la URL.",
					"PICTURE_URL_NOT_ALLOWED",
				);
			}

			if (!/^https?:\/\//i.test(value)) {
				throw httpError(
					400,
					"La URL de la foto tiene que empezar por http:// o https://.",
					"PICTURE_URL_INVALID",
				);
			}

			data.pictureUrl = value;
		}
	}

	const user = await prisma.user.update({
		where: { id },
		data,
		select: ME_USER_SELECT,
	});

	return { ...user, ...(await getHostRatingSummary(id)) };
}

async function updateUserPicture(id, file) {
	const url = await uploadAvatar(file.buffer, {
		userId: id,
		mimetype: file.mimetype,
	});

	const user = await prisma.user.update({
		where: { id },
		data: { pictureUrl: url },
		select: ME_USER_SELECT,
	});

	return { ...user, ...(await getHostRatingSummary(id)) };
}

module.exports = {
	getTopGenreByUser,
	searchUsers,
	getUserById,
	getMe,
	getHostRatingSummary,
	updateUser,
	updateUserPicture,
};
