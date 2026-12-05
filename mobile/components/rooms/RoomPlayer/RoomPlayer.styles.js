import { StyleSheet } from "react-native";
import { colors, spacing, radius, text } from "../../../theme";

export const ROOM_PLAYER_STYLES = StyleSheet.create({
	container: {
		backgroundColor: colors.surfaceLight,
		borderRadius: radius.card,
		padding: spacing.lg,
	},
	topRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.md,
	},
	cover: {
		width: 56,
		height: 56,
		borderRadius: radius.lg,
		backgroundColor: colors.light,
		alignItems: "center",
		justifyContent: "center",
		overflow: "hidden",
		flexShrink: 0,
	},
	coverImage: {
		width: "100%",
		height: "100%",
	},
	textBlock: {
		flex: 1,
		minWidth: 0,
	},
	title: {
		...text.large,
		color: colors.textPrimary,
	},
	artist: {
		...text.medium,
		color: colors.textMuted,
		marginTop: 2,
	},
	muteButton: {
		width: 40,
		height: 40,
		borderRadius: radius.lg,
		backgroundColor: colors.plaster,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	progress: {
		marginTop: spacing.md,
	},
	resumeButton: {
		marginTop: spacing.md,
		paddingVertical: spacing.sm,
		borderRadius: radius.sm,
		backgroundColor: colors.fucsia,
		alignItems: "center",
	},
	resumeText: {
		...text.button,
		color: colors.lighter,
	},
	controlsRow: {
		marginTop: spacing.md,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: spacing.md,
	},
	controlButton: {
		width: 48,
		height: 48,
		borderRadius: radius.full,
		alignItems: "center",
		justifyContent: "center",
	},
	controlPressed: {
		backgroundColor: colors.volume,
	},
	voteButton: {
		paddingHorizontal: spacing.lg,
		paddingVertical: spacing.sm,
		borderRadius: radius.full,
		backgroundColor: colors.volume,
	},
	voteText: {
		...text.button,
		color: colors.textPrimary,
	},
	votes: {
		...text.regular,
		color: colors.textPrimary,
		marginTop: spacing.md,
		textAlign: "center",
	},
	votesValue: {
		color: colors.fucsia,
	},
	ratedRow: {
		marginTop: spacing.sm,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: spacing.sm,
	},
	ratedText: {
		...text.medium,
		color: colors.textMuted,
	},
	rateRow: {
		marginTop: spacing.sm,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: spacing.sm,
	},
	rateLabel: {
		...text.medium,
		color: colors.textMuted,
		textAlign: "center",
	},
	hearts: {
		flexDirection: "row",
		alignItems: "center",
	},
	heartButton: {
		width: 36,
		minHeight: 48,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: radius.sm,
	},
	checkSlot: {
		width: 36,
		height: 48,
		alignItems: "center",
		justifyContent: "center",
	},
	checkButton: {
		width: 32,
		height: 32,
		borderRadius: radius.full,
		backgroundColor: colors.fucsia,
		alignItems: "center",
		justifyContent: "center",
	},
	progressHint: {
		...text.medium,
		color: colors.textMuted,
		marginTop: spacing.xs,
		textAlign: "center",
	},
	pressed: {
		opacity: 0.75,
	},
	disabled: {
		opacity: 0.5,
	},
});
