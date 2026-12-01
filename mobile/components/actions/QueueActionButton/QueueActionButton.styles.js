import { StyleSheet } from "react-native";
import { colors, spacing } from "../../../theme";

export const QUEUE_ACTION_BUTTON_STYLES = StyleSheet.create({
	button: {
		padding: spacing.xs,
		borderRadius: 999,
		alignItems: "center",
		justifyContent: "center",
	},
	buttonAdded: {
		borderWidth: 2,
		borderColor: colors.lighter,
	},
	buttonPressed: {
		transform: [{ scale: 0.9 }],
	},
	buttonDisabled: {
		opacity: 0.4,
	},
	srOnly: {
		position: "absolute",
		width: 1,
		height: 1,
		opacity: 0,
	},
});