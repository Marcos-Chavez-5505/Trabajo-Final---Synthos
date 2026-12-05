import { StyleSheet } from "react-native";
import { colors, spacing, text } from "../../../theme";

export const MOOD_RESULTS_STYLES = StyleSheet.create({
	container: {
		marginTop: spacing.xxl,
		gap: spacing.md,
	},
	title: {
		...text.header4,
		color: colors.textPrimary,
	},
	titleMood: {
		color: colors.lightMuted,
	},
	list: {
		gap: spacing.sm,
	},
	empty: {
		...text.regular,
		color: colors.lightMuted,
	},
});
