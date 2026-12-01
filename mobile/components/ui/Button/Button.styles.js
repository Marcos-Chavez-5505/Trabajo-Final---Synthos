import { StyleSheet } from "react-native";
import {
	colors,
	opacity,
	radius,
	sizes,
	spacing,
	text,
} from "../../../theme";

export const BUTTON_STYLES = StyleSheet.create({
	base: {
		height: sizes.buttonHeight,
		minHeight: sizes.buttonHeight,
		paddingHorizontal: spacing.xl,
		borderRadius: radius.full,
		alignItems: "center",
		justifyContent: "center",
		alignSelf: "flex-start",
		overflow: "hidden",
	},
	primary: {
		backgroundColor: colors.fucsia,
	},
	secondary: {
		backgroundColor: colors.volume,
	},
	pressed: {
		opacity: opacity.subtle,
	},
	disabled: {
		opacity: opacity.disabled,
	},
	label: {
		...text.button,
		color: colors.textPrimary,
	},
	labelHidden: {
		opacity: 0,
	},
	loadingOverlay: {
		position: "absolute",
		top: 0,
		right: 0,
		bottom: 0,
		left: 0,
		alignItems: "center",
		justifyContent: "center",
	},
});
