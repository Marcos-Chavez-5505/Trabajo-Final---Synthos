import { StyleSheet } from "react-native";
import { colors, spacing, radius, text } from "../../theme";

export const SEARCH_PERSON_ROW_STYLES = StyleSheet.create({
	action: {
		alignItems: "flex-end",
		gap: spacing.xs,
		maxWidth: 120,
	},
	badge: {
		backgroundColor: colors.volume,
		borderRadius: radius.sm,
		paddingHorizontal: spacing.xs,
		paddingVertical: 2,
	},
	badgeText: {
		...text.medium,
		color: colors.textPrimary,
	},
	genrePill: {
		alignSelf: "flex-start",
		backgroundColor: colors.volume,
		borderRadius: radius.full,
		marginTop: spacing.sm,
		maxWidth: "100%",
		paddingHorizontal: spacing.sm,
		paddingVertical: 2,
	},
	genreText: {
		...text.medium,
		color: colors.fucsia,
		textTransform: "uppercase",
	},
	error: {
		...text.medium,
		color: colors.textMuted,
		textAlign: "right",
	},
});
