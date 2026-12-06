import { StyleSheet } from "react-native";
import { colors, spacing, fontSize, lineHeight, fontWeight } from "../../../theme";

export const HORIZONTAL_SECTION_STYLES = StyleSheet.create({
	title: {
		color: colors.textPrimary,
		fontSize: fontSize.header4,
		lineHeight: lineHeight.header4,
		fontWeight: fontWeight.bold,
		marginTop: spacing.xl,
		marginBottom: spacing.md,
	},
	carousel: {
		paddingBottom: spacing.sm,
	},
	carouselContent: {
		gap: spacing.md,
		paddingRight: spacing.lg,
	},
	trailing: {
		alignSelf: "center",
	},
});
