export const SEARCH_TABS = {
	ALL: "todos",
	SONGS: "canciones",
	ARTISTS: "artistas",
	GENRES: "generos",
	ALBUMS: "albumes",
	PEOPLE: "personas",
};

export const SEARCH_TABS_LIST = [
	{ key: SEARCH_TABS.ALL, label: "Todos" },
	{ key: SEARCH_TABS.SONGS, label: "Canciones", songFilter: "title" },
	{ key: SEARCH_TABS.ARTISTS, label: "Artistas", songFilter: "artist" },
	{ key: SEARCH_TABS.GENRES, label: "Géneros", songFilter: "genre" },
	{ key: SEARCH_TABS.ALBUMS, label: "Álbumes" },
	{ key: SEARCH_TABS.PEOPLE, label: "Personas" },
];

export const SEARCH_PREVIEW_COUNT = 5;
export const PEOPLE_PAGE_SIZE = 12;
