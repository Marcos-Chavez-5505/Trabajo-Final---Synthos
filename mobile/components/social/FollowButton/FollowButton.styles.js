import { StyleSheet } from "react-native";
import {
	colors,
	spacing,
	radius,
	sizes,
	fontWeight,
	text,
} from "../../../theme";

export const FOLLOW_BUTTON_STYLES = StyleSheet.create({
	button: {
		alignSelf: "flex-start",
		backgroundColor: colors.fucsia,
		borderRadius: radius.full,
		paddingVertical: spacing.sm,
		paddingHorizontal: spacing.md,
	},
	compactButton: {
		paddingVertical: spacing.xs,
		paddingHorizontal: spacing.sm,
	},
	pillButton: {
		height: sizes.buttonHeight,
		minHeight: sizes.buttonHeight,
		paddingVertical: 0,
		paddingHorizontal: spacing.lg,
		borderRadius: radius.full,
		alignItems: "center",
		justifyContent: "center",
	},
	followingButton: {
		backgroundColor: colors.volume,
	},
	label: {
		...text.button,
		color: colors.textPrimary,
		fontWeight: fontWeight.medium,
	},
	compactLabel: {
		...text.medium,
		fontWeight: fontWeight.medium,
	},
	pressed: {
		opacity: 0.85,
	},
	disabled: {
		opacity: 0.5,
	},
});
