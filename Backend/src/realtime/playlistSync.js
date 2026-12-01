const prisma = require("../prisma/prismaClient");

/**
 * Avisa a las salas activas que usan esta playlist como fuente que sus
 * canciones cambiaron. Se llama desde los endpoints que mutan `playlist_song`
 * (agregar, quitar, reordenar, update en batch) para que los miembros de la
 * sala refresquen `room.songs` sin salir y volver a entrar.
 *
 * No hace nada si la playlist no es fuente de ninguna sala activa.
 */
async function notifyRoomsUsingPlaylist(io, playlistId) {
	if (!io) return;

	const rooms = await prisma.room.findMany({
		where: { idPlaylistSource: playlistId, status: "activa" },
		select: { id: true },
	});

	if (rooms.length === 0) return;

	for (const room of rooms) {
		io.to(`room:${room.id}`).emit("room:playlist-updated", {
			roomId: room.id,
		});
	}
}

module.exports = { notifyRoomsUsingPlaylist };