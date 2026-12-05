import { StyleSheet } from "react-native";
import {
	colors,
	radius,
	sizes,
	spacing,
	text,
} from "../../theme";

export const PROFILE_EDIT_STYLES = StyleSheet.create({
	content: {
		gap: spacing.md,
	},
	photoRow: {
		flexDirection: "row",
		alignItems: "center",
		flexWrap: "wrap",
		gap: spacing.lg,
	},
	photoActions: {
		flex: 1,
		minWidth: 0,
		gap: spacing.sm,
	},
	hint: {
		...text.medium,
		color: colors.textMuted,
	},
	field: {
		gap: spacing.xs,
	},
	label: {
		...text.medium,
		color: colors.textMuted,
	},
	input: {
		minHeight: sizes.buttonHeight,
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.sm,
		borderRadius: radius.md,
		backgroundColor: colors.volume,
		...text.regular,
		color: colors.textPrimary,
	},
	textarea: {
		minHeight: spacing.xxl * 3,
		paddingTop: spacing.sm,
		textAlignVertical: "top",
	},
	email: {
		...text.medium,
		color: colors.textMuted,
		paddingHorizontal: spacing.xs,
	},
	counter: {
		...text.medium,
		color: colors.textMuted,
		textAlign: "right",
	},
	counterAccent: {
		color: colors.fucsia,
	},
	counterError: {
		color: colors.red,
	},
	buttonsRow: {
		flexDirection: "row",
		justifyContent: "flex-end",
		gap: spacing.sm,
		marginTop: spacing.sm,
	},
});
