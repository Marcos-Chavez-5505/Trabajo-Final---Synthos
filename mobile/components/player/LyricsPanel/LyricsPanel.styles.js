import { StyleSheet } from "react-native";
import { colors, fontWeight, spacing, text } from "../../../theme";

export const LYRICS_PANEL_STYLES = StyleSheet.create({
	viewport: {
		flex: 1,
		overflow: "hidden",
	},
	lines: {
		alignSelf: "center",
		gap: spacing.md,
	},
	plainContent: {
		flexGrow: 1,
		justifyContent: "center",
		paddingVertical: spacing.lg,
	},
	line: {
		...text.header3,
		color: colors.textMuted,
		textAlign: "center",
	},
	lineActive: {
		color: colors.lighter,
	},
	notice: {
		...text.regular,
		color: colors.textMuted,
		textAlign: "center",
	},
	plainText: {
		...text.large,
		fontWeight: fontWeight.bold,
		color: colors.lighter,
		textAlign: "center",
	},
});
