import { StyleSheet } from "react-native";
import {
	colors,
	spacing,
	fontWeight,
	text,
} from "../../../theme";

export const FOLLOW_STATS_STYLES = StyleSheet.create({
	row: {
		flexDirection: "row",
		gap: spacing.xl,
		marginTop: spacing.lg,
	},
	stat: {
		alignItems: "flex-start",
	},
	value: {
		...text.regular,
		color: colors.textPrimary,
		fontWeight: fontWeight.medium,
	},
	label: {
		...text.medium,
		color: colors.textMuted,
		marginTop: 2,
	},
	pressed: {
		opacity: 0.7,
	},
	inlineRow: {
		flexDirection: "row",
		alignItems: "center",
		flexWrap: "wrap",
		gap: spacing.xs,
		marginTop: spacing.lg,
	},
	inlineStat: {
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.xs,
	},
	inlineValue: {
		...text.regular,
		color: colors.fucsia,
		fontWeight: fontWeight.medium,
	},
	inlineLabel: {
		...text.regular,
		color: colors.textMuted,
	},
	inlineSeparator: {
		...text.regular,
		color: colors.textMuted,
	},
});
