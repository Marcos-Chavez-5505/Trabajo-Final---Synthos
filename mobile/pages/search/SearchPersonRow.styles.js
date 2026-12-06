import { StyleSheet } from "react-native";
import { colors, spacing, radius, text } from "../../theme";

export const SEARCH_PERSON_ROW_STYLES = StyleSheet.create({
	badge: {
		alignItems: "center",
		flexDirection: "row",
		gap: 6,
	},
	badgeDot: {
		backgroundColor: colors.fucsia,
		borderRadius: radius.full,
		height: 6,
		width: 6,
	},
	badgeText: {
		...text.medium,
		color: colors.textMuted,
	},
	followButton: {
		paddingHorizontal: spacing.lg,
	},
	error: {
		...text.medium,
		color: colors.textMuted,
		textAlign: "right",
	},
});
