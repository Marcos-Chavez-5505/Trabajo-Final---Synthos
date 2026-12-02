import { StyleSheet } from "react-native";
import { colors, spacing, radius, text, fontWeight } from "../../../theme";

export const ROOM_PLAYLIST_STYLES = StyleSheet.create({
	container: {
		backgroundColor: colors.surfaceLight,
		borderRadius: radius.card,
		padding: spacing.lg,
	},
	title: {
		...text.header3,
		color: colors.textPrimary,
	},
	list: {
		marginTop: spacing.md,
		gap: spacing.sm,
	},
	row: {
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.md,
		padding: spacing.sm,
		paddingRight: spacing.md,
		borderRadius: radius.lg,
		backgroundColor: colors.surface,
	},
	rowCurrent: {
		backgroundColor: colors.volume,
	},
	rowPressed: {
		opacity: 0.8,
	},
	index: {
		width: 20,
		marginLeft: spacing.xs,
		alignItems: "center",
		justifyContent: "center",
	},
	indexText: {
		...text.tiny,
		color: colors.textMuted,
		fontWeight: fontWeight.bold,
	},
	cover: {
		width: 56,
		height: 56,
		borderRadius: radius.md,
	},
	coverFallback: {
		backgroundColor: colors.wall,
		alignItems: "center",
		justifyContent: "center",
	},
	textBlock: {
		flex: 1,
		minWidth: 0,
	},
	songTitle: {
		...text.regular,
		color: colors.textPrimary,
	},
	songArtist: {
		...text.medium,
		color: colors.textMuted,
		marginTop: 2,
	},
});
