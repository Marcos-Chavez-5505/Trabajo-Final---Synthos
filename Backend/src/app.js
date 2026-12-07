const express = require("express");
const cors = require("cors");

const songRoutes = require("./routes/song.routes");
const albumRoutes = require("./routes/album.routes");
const artistRoutes = require("./routes/artist.routes");
const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const favoriteRoutes = require("./routes/favorite.routes");
const playlistRoutes = require("./routes/playlist.routes");
const roomRoutes = require("./routes/room.routes");
const notificationRoutes = require("./routes/notification.routes");
const appRoutes = require("./routes/app.routes");

const prismaErrorHandler = require("./middlewares/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());

//! TODOS LOS ENDPOINTS EMPIEZAN POR /API
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/songs", songRoutes);
app.use("/api/albums", albumRoutes);
app.use("/api/artists", artistRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/playlists", playlistRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/app", appRoutes);

app.use(prismaErrorHandler);
app.use((err, req, res, next) => {
	const status = Number.isInteger(err.httpStatus) ? err.httpStatus : 500;

	if (status >= 500) {
		console.error("[Unhandled Error]", err);
	}

	res.status(status).json({
		status: "error",
		message: err.message || "Ha ocurrido un error en el servidor",
		...(err.code ? { code: err.code } : {}),
		...(err.extra || {}),
	});
});

module.exports = app;
