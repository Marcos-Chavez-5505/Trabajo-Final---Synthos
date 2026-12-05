const prisma = require("../prisma/prismaClient");
const { httpError } = require("../utils/errors");
const { paginatedSearch } = require("../utils/pagination");

const LIMIT = 10;

const SONG_INCLUDE = {
	songGenres: { include: { genre: true } },
	songMoods: { include: { mood: true } },
	artist: true,
	album: { select: { id: true, name: true } },
	lyrics: true,
};

const VALID_EXPRESSIONS = ["neutral", "happy", "sad", "angry"];
const RECOMMENDATIONS_LIMIT = 20;

// Filtros del proceso de canciones. `all` es el OR de los cuatro campos y es el
// default; los otros acotan a uno. El controller valida el enum antes de llegar.
// El nombre del álbum NO es un filtro: el chip "Álbum" lleva a `type=albums`,
// que devuelve entidades álbum en vez de canciones.
const SONG_SEARCH_FILTERS = ["all", "title", "artist", "genre"];
const DEFAULT_SONG_SEARCH_FILTER = "all";

function buildSongSearchWhere(term, filter = DEFAULT_SONG_SEARCH_FILTER) {
	if (!term) return {};

	const contains = { contains: term, mode: "insensitive" };
	const byTitle = { title: contains };
	const byArtist = { artist: { name: contains } };
	const byAlbum = { album: { name: contains } };
	const byGenre = { songGenres: { some: { genre: { name: contains } } } };
	const criteria = { title: byTitle, artist: byArtist, genre: byGenre };

	return {
		OR: filter === "all" ? [byTitle, byArtist, byAlbum, byGenre] : [criteria[filter]],
	};
}

async function searchSongs(query, pagination = {}) {
	const term = typeof query === "string" ? query.trim() : "";
	const { filter = DEFAULT_SONG_SEARCH_FILTER, ...pageParams } = pagination;

	return paginatedSearch({
		delegate: prisma.song,
		where: buildSongSearchWhere(term, filter),
		include: SONG_INCLUDE,
		pagination: pageParams,
	});
}

async function getSongs(cursor = null) {
	const songs = await prisma.song.findMany({
		take: LIMIT,
		skip: cursor ? 1 : 0,
		cursor: cursor ? { id: cursor } : undefined,
		include: SONG_INCLUDE,
		orderBy: { id: "asc" },
	});

	const nextCursor = songs.length > 0 ? songs[songs.length - 1].id : null;
	const hasMore = songs.length === LIMIT;

	return { songs, nextCursor, hasMore };
}

async function getSongById(songId) {
	const song = await prisma.song.findUniqueOrThrow({
		where: { id: songId },
		include: SONG_INCLUDE,
	});

	return song;
}

async function getSongLyrics(songId) {
	return prisma.song.findUnique({
		where: { id: songId },
		select: {
			lyrics: {
				select: {
					text: true,
					source: true,
					language: true,
					isSynced: true,
					lines: {
						select: { position: true, timestampMs: true, text: true },
						orderBy: { position: "asc" },
					},
				},
			},
		},
	});
}

async function getRecommendationsByExpression(expression) {
	if (!VALID_EXPRESSIONS.includes(expression)) {
		throw httpError(
			400,
			`"${expression}" no es un estado de ánimo válido.`,
			"INVALID_EXPRESSION",
			{ allowed: VALID_EXPRESSIONS },
		);
	}

	const rows = await prisma.$queryRaw`
		SELECT s.id
		FROM song s
		JOIN song_mood sm ON sm.id_song = s.id
		JOIN mood m ON m.id = sm.id_mood
		WHERE m.name = ${expression}
		ORDER BY RANDOM()
		LIMIT ${RECOMMENDATIONS_LIMIT}
	`;

	const ids = rows.map((r) => r.id);
	if (ids.length === 0) return [];

	return prisma.song.findMany({
		where: { id: { in: ids } },
		include: SONG_INCLUDE,
	});
}

module.exports = {
	SONG_SEARCH_FILTERS,
	DEFAULT_SONG_SEARCH_FILTER,
	buildSongSearchWhere,
	getSongs,
	getSongById,
	getSongLyrics,
	searchSongs,
	getRecommendationsByExpression,
};
