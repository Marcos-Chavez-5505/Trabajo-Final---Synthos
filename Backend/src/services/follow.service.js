const prisma = require("../prisma/prismaClient");
const { paginatedSearch } = require("../utils/pagination");

const USER_PREVIEW = {
	id: true,
	username: true,
	pictureUrl: true,
};

async function userExists(userId) {
	const user = await prisma.user.findUnique({
		where: { id: userId },
		select: { id: true },
	});
	return Boolean(user);
}

async function followUser(followerId, followedId) {
	const existing = await prisma.follow.findUnique({
		where: {
			followerId_followedId: { followerId, followedId },
		},
	});

	if (existing) return { alreadyFollowing: true };

	await prisma.follow.create({
		data: { followerId, followedId },
	});

	return { followed: true };
}

async function unfollowUser(followerId, followedId) {
	const existing = await prisma.follow.findUnique({
		where: {
			followerId_followedId: { followerId, followedId },
		},
	});

	if (!existing) return { notFollowing: true };

	await prisma.follow.delete({
		where: {
			followerId_followedId: { followerId, followedId },
		},
	});

	return { unfollowed: true };
}

async function withViewerRelation(users, viewerId) {
	if (!viewerId || users.length === 0) return users;

	const ids = users.map((u) => u.id);
	const [viewerFollows, followsViewer] = await Promise.all([
		prisma.follow.findMany({
			where: { followerId: viewerId, followedId: { in: ids } },
			select: { followedId: true },
		}),
		prisma.follow.findMany({
			where: { followedId: viewerId, followerId: { in: ids } },
			select: { followerId: true },
		}),
	]);

	const following = new Set(viewerFollows.map((r) => r.followedId));
	const followers = new Set(followsViewer.map((r) => r.followerId));

	return users.map((u) => ({
		...u,
		isFollowing: following.has(u.id),
		followsMe: followers.has(u.id),
	}));
}

async function getFollowers(userId, viewerId = null, pagination = {}) {
	const result = await paginatedSearch({
		delegate: prisma.follow,
		where: { followedId: userId },
		orderBy: [{ followDate: "desc" }, { followerId: "asc" }],
		include: {
			follower: { select: USER_PREVIEW },
		},
		pagination,
	});

	return {
		...result,
		items: await withViewerRelation(
			result.items.map((r) => r.follower),
			viewerId,
		),
	};
}

async function getFollowing(userId, viewerId = null, pagination = {}) {
	const result = await paginatedSearch({
		delegate: prisma.follow,
		where: { followerId: userId },
		orderBy: [{ followDate: "desc" }, { followedId: "asc" }],
		include: {
			followed: { select: USER_PREVIEW },
		},
		pagination,
	});

	return {
		...result,
		items: await withViewerRelation(
			result.items.map((r) => r.followed),
			viewerId,
		),
	};
}

module.exports = {
	userExists,
	followUser,
	unfollowUser,
	getFollowers,
	getFollowing,
};