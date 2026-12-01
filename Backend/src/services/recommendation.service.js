const prisma = require("../prisma/prismaClient");

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 50;

const SONG_INCLUDE = {
	songGenres: { include: { genre: true } },
	songMoods: { include: { mood: true } },
	artist: true,
};

const AUTHOR_PREVIEW = {
	id: true,
	username: true,
	pictureUrl: true,
};

const RECOMMENDATION_INCLUDE = {
	author: { select: AUTHOR_PREVIEW },
	song: { include: SONG_INCLUDE },
};

async function userExists(userId) {
	const user = await prisma.user.findUnique({
		where: { id: userId },
		select: { id: true },
	});
	return Boolean(user);
}

async function songExists(songId) {
	const song = await prisma.song.findUnique({
		where: { id: songId },
		select: { id: true },
	});
	return Boolean(song);
}

async function hasMutualFollow(userA, userB) {
	const rows = await prisma.follow.findMany({
		where: {
			OR: [
				{ followerId: userA, followedId: userB },
				{ followerId: userB, followedId: userA },
			],
		},
	});
	return rows.length === 2;
}

async function createRecommendation({ idAuthor, idUser, songId, text }) {
	return prisma.$transaction(async (tx) => {
		const content = await tx.content.create({
			data: { idAuthor, idSong: songId, text },
		});

		await tx.contentPlayement.create({
			data: { idContent: content.id, idUser },
		});

		return tx.content.findUnique({
			where: { id: content.id },
			include: RECOMMENDATION_INCLUDE,
		});
	});
}

// Mismo criterio de validación que `user.service.searchUsers`: un valor no
// numérico o menor a 1 cae al default, y pageSize se recorta al máximo.
function toPage(value, fallback) {
	const parsed = Number.parseInt(value, 10);
	return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function toPageSize(value) {
	return Math.min(toPage(value, DEFAULT_PAGE_SIZE), MAX_PAGE_SIZE);
}

async function getRecommendationsForProfile(
	profileId,
	viewerId,
	{ page, pageSize } = {},
) {
	const where =
		viewerId === profileId
			? { playements: { some: { idUser: profileId } } }
			: {
					idAuthor: viewerId,
					playements: { some: { idUser: profileId } },
				};

	const currentPage = toPage(page, 1);
	const size = toPageSize(pageSize);
	const skip = (currentPage - 1) * size;

	const [total, recommendations] = await Promise.all([
		prisma.content.count({ where }),
		prisma.content.findMany({
			where,
			// El id desempata para que dos páginas consecutivas no se pisen
			// cuando varias recomendaciones comparten fecha.
			orderBy: [{ date: "desc" }, { id: "desc" }],
			skip,
			take: size,
			include: RECOMMENDATION_INCLUDE,
		}),
	]);

	return {
		recommendations,
		page: currentPage,
		pageSize: size,
		total,
		totalPages: Math.max(1, Math.ceil(total / size)),
	};
}

async function getFollowStatus(viewerId, targetId) {
	const [viewerFollowsTarget, targetFollowsViewer] = await Promise.all([
		prisma.follow.findUnique({
			where: {
				followerId_followedId: { followerId: viewerId, followedId: targetId },
			},
		}),
		prisma.follow.findUnique({
			where: {
				followerId_followedId: { followerId: targetId, followedId: viewerId },
			},
		}),
	]);

	const viewerFollows = Boolean(viewerFollowsTarget);
	const targetFollows = Boolean(targetFollowsViewer);

	return {
		viewerFollows,
		targetFollows,
		isMutual: viewerFollows && targetFollows,
	};
}

module.exports = {
	userExists,
	songExists,
	hasMutualFollow,
	createRecommendation,
	getRecommendationsForProfile,
	getFollowStatus,
};