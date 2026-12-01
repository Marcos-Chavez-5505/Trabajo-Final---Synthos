import { StyleSheet } from "react-native";
import { colors, opacity, spacing, text } from "../../../theme";

export const PROFILE_BIO_STYLES = StyleSheet.create({
	container: {
		minWidth: 0,
	},
	text: {
		...text.regular,
		color: colors.textMuted,
		flexShrink: 1,
	},
	measure: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		opacity: 0,
	},
	seeMoreButton: {
		alignSelf: "flex-start",
		marginTop: spacing.xs,
	},
	seeMore: {
		...text.medium,
		color: colors.fucsia,
	},
	pressed: {
		opacity: opacity.muted,
	},
	fullText: {
		...text.regular,
		color: colors.textPrimary,
	},
});
