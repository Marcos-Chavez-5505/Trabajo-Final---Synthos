import { StyleSheet } from "react-native";
import {
	colors,
	opacity,
	radius,
	sizes,
	spacing,
	text,
} from "../../../theme";

export const MENU_SHEET_STYLES = StyleSheet.create({
	header: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		gap: spacing.md,
	},
	title: {
		...text.header4,
		color: colors.textPrimary,
		flex: 1,
	},
	close: {
		padding: spacing.xs,
		borderRadius: radius.sm,
	},
	closePressed: {
		opacity: opacity.muted,
	},
	description: {
		...text.medium,
		color: colors.textMuted,
	},
	actions: {
		gap: spacing.xs,
	},
	action: {
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.md,
		minHeight: sizes.buttonHeight + spacing.sm,
		paddingHorizontal: spacing.md,
		borderRadius: radius.lg,
	},
	actionPressed: {
		backgroundColor: colors.volume,
	},
	actionSelected: {
		backgroundColor: colors.volume,
	},
	actionPressedDestructive: {
		backgroundColor: colors.dangerBg,
	},
	actionDisabled: {
		opacity: opacity.disabled,
	},
	icon: {
		width: spacing.xl,
		alignItems: "center",
		justifyContent: "center",
	},
	label: {
		...text.regular,
		color: colors.textPrimary,
		flex: 1,
	},
	labelDestructive: {
		color: colors.red,
	},
});
