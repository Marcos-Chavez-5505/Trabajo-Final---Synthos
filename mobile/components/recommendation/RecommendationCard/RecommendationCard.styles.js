import { StyleSheet } from "react-native";
import {
	borderWidth,
	colors,
	opacity,
	radius,
	spacing,
	text,
} from "../../../theme";

export const RECOMMENDATION_CARD_MEASUREMENTS = {
	avatarSize: spacing.xxl * 2,
	coverSize: spacing.xxl + spacing.xl,
	playSize: spacing.xl * 2,
	playIcon: spacing.lg + spacing.xs,
	songMinWidth: spacing.xxl * 7,
};

export const RECOMMENDATION_CARD_STYLES = StyleSheet.create({
	card: {
		padding: spacing.xl,
		borderWidth: borderWidth.sm,
		borderColor: colors.volume,
		borderRadius: radius["2xl"],
	},
	content: {
		gap: spacing.lg,
	},
	contentWide: {
		flexDirection: "row",
		alignItems: "center",
	},
	author: {
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.lg,
		flexShrink: 0,
	},
	authorWide: {
		maxWidth: "40%",
	},
	authorText: {
		minWidth: 0,
		flexShrink: 1,
	},
	name: {
		...text.header4,
		color: colors.textPrimary,
	},
	date: {
		...text.medium,
		color: colors.textMuted,
	},
	song: {
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.lg,
		padding: spacing.md,
		borderRadius: radius["2xl"],
		backgroundColor: colors.surfaceLight,
		minWidth: 0,
	},
	songWide: {
		flex: 1,
		minWidth: RECOMMENDATION_CARD_MEASUREMENTS.songMinWidth,
	},
	cover: {
		width: RECOMMENDATION_CARD_MEASUREMENTS.coverSize,
		height: RECOMMENDATION_CARD_MEASUREMENTS.coverSize,
		borderRadius: radius.lg,
	},
	coverFallback: {
		backgroundColor: colors.volume,
	},
	songText: {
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
	},
	playButton: {
		width: RECOMMENDATION_CARD_MEASUREMENTS.playSize,
		height: RECOMMENDATION_CARD_MEASUREMENTS.playSize,
		borderRadius: radius.full,
		backgroundColor: colors.salmon,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	pressed: {
		opacity: opacity.subtle,
	},
	message: {
		...text.large,
		color: colors.textPrimary,
		marginTop: spacing.lg + spacing.xs,
	},
});
