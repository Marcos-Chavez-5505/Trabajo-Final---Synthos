import { StyleSheet } from "react-native";
import { colors, fontWeight, radius, spacing, text } from "../../../theme";

export const USER_ROW_STYLES = StyleSheet.create({
	card: {
		backgroundColor: colors.surfaceLight,
		borderRadius: radius.lg,
		gap: spacing.lg,
		padding: 20,
		width: "100%",
	},
	content: {
		alignItems: "center",
		flexDirection: "row",
		gap: spacing.lg,
		minWidth: 0,
	},
	text: {
		flex: 1,
		minWidth: 0,
	},
	titleRow: {
		alignItems: "center",
		columnGap: spacing.sm,
		flexDirection: "row",
		flexWrap: "wrap",
		rowGap: 2,
	},
	title: {
		...text.regular,
		color: colors.textPrimary,
		flexShrink: 1,
	},
	bio: {
		...text.medium,
		color: colors.textMuted,
		marginTop: spacing.xs,
	},
	footer: {
		alignItems: "center",
		flexDirection: "row",
		gap: spacing.lg,
	},
	action: {
		marginLeft: "auto",
	},
	genrePill: {
		backgroundColor: colors.volume,
		borderRadius: radius.full,
		flexShrink: 1,
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.xs,
	},
	genreText: {
		...text.medium,
		color: colors.fucsia,
		fontWeight: fontWeight.bold,
		textTransform: "uppercase",
	},
	pressed: {
		opacity: 0.7,
	},
});
