import { StyleSheet } from "react-native";
import {
	colors,
	fontSize,
	fontWeight,
	radius,
	spacing,
} from "../../../theme";

export const HOME_PILLS_STYLES = StyleSheet.create({
	content: {
		alignItems: "center",
		flexDirection: "row",
		gap: spacing.sm,
	},
	pill: {
		backgroundColor: colors.surfaceLight,
		paddingVertical: spacing.xs,
		paddingHorizontal: spacing.lg,
		borderRadius: radius.full,
	},
	pillActive: {
		backgroundColor: colors.fucsia,
	},
	pillText: {
		color: colors.textPrimary,
		fontSize: fontSize.medium,
		fontWeight: fontWeight.medium,
	},
});
