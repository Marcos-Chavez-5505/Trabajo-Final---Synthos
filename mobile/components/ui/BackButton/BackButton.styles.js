import { StyleSheet } from "react-native";
import { colors, opacity, radius, sizes, spacing } from "../../../theme";

export const BACK_BUTTON_STYLES = StyleSheet.create({
	button: {
		alignSelf: "flex-start",
		width: sizes.buttonHeight,
		height: sizes.buttonHeight,
		borderRadius: radius.full,
		backgroundColor: colors.volume,
		alignItems: "center",
		justifyContent: "center",
		marginBottom: spacing.md,
	},
	pressed: {
		opacity: opacity.muted,
	},
});
