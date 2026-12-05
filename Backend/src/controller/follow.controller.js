const followService = require("../services/follow.service");
const notificationService = require("../services/notification.service");
const { httpError } = require("../utils/errors");

function parseId(raw) {
	const id = Number(raw);
	return Number.isInteger(id) && id > 0 ? id : null;
}

function requireId(raw) {
	const id = parseId(raw);
	if (!id) {
		throw httpError(400, "Id inválido.", "INVALID_ID");
	}
	return id;
}

async function follow(req, res, next) {
	try {
		const followerId = req.user.sub;
		const followedId = requireId(req.params.id);

		if (followerId === followedId) {
			throw httpError(
				400,
				"No podés seguirte a vos mismo.",
				"FOLLOW_SELF",
			);
		}

		const exists = await followService.userExists(followedId);
		if (!exists) {
			throw httpError(404, "El usuario no existe.", "USER_NOT_FOUND");
		}

		const result = await followService.followUser(followerId, followedId);

		if (result.alreadyFollowing) {
			return res.status(200).json({
				status: "success",
				message: "Ya seguís a este usuario.",
			});
		}

		await notificationService.notifyUser(req.app.get("io"), {
			idUser: followedId,
			idActor: followerId,
			type: "follow",
		});

		return res.status(200).json({
			status: "success",
			message: "Usuario seguido correctamente.",
		});
	} catch (error) {
		next(error);
	}
}

async function unfollow(req, res, next) {
	try {
		const followerId = req.user.sub;
		const followedId = requireId(req.params.id);

		const exists = await followService.userExists(followedId);
		if (!exists) {
			throw httpError(404, "El usuario no existe.", "USER_NOT_FOUND");
		}

		const result = await followService.unfollowUser(followerId, followedId);

		if (result.notFollowing) {
			throw httpError(
				404,
				"No seguías a este usuario.",
				"NOT_FOLLOWING",
			);
		}

		return res.status(200).json({
			status: "success",
			message: "Dejaste de seguir al usuario.",
		});
	} catch (error) {
		next(error);
	}
}

async function getFollowers(req, res, next) {
	try {
		const userId = requireId(req.params.id);

		const exists = await followService.userExists(userId);
		if (!exists) {
			throw httpError(404, "El usuario no existe.", "USER_NOT_FOUND");
		}

		const result = await followService.getFollowers(
			userId,
			req.user ? Number(req.user.sub) : null,
			{ page: req.query.page, pageSize: req.query.pageSize },
		);

		return res.status(200).json({ status: "success", ...result });
	} catch (error) {
		next(error);
	}
}

async function getFollowing(req, res, next) {
	try {
		const userId = requireId(req.params.id);

		const exists = await followService.userExists(userId);
		if (!exists) {
			throw httpError(404, "El usuario no existe.", "USER_NOT_FOUND");
		}

		const result = await followService.getFollowing(
			userId,
			req.user ? Number(req.user.sub) : null,
			{ page: req.query.page, pageSize: req.query.pageSize },
		);

		return res.status(200).json({ status: "success", ...result });
	} catch (error) {
		next(error);
	}
}

module.exports = {
	follow,
	unfollow,
	getFollowers,
	getFollowing,
};