import { StyleSheet } from "react-native";
import {
	colors,
	spacing,
	radius,
	text,
	fontWeight,
} from "../../../theme";

export const PLAYLIST_EDIT_SHEET_STYLES = StyleSheet.create({
	content: {
		gap: spacing.lg,
	},
	header: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		gap: spacing.md,
	},
	title: {
		...text.header3,
		color: colors.textPrimary,
	},
	close: {
		padding: spacing.xs,
	},
	field: {
		gap: spacing.sm,
	},
	label: {
		...text.medium,
		color: colors.textMuted,
	},
	input: {
		backgroundColor: colors.shadow,
		borderRadius: radius.sm,
		paddingHorizontal: spacing.md,
		minHeight: 40,
		color: colors.textPrimary,
	},
	textarea: {
		minHeight: 96,
		paddingTop: spacing.sm,
		textAlignVertical: "top",
	},
	counter: {
		...text.medium,
		color: colors.textMuted,
		textAlign: "right",
		fontWeight: fontWeight.bold,
	},
	counterError: {
		color: colors.red,
	},
	error: {
		...text.medium,
		color: colors.red,
		backgroundColor: colors.dangerBg,
		borderRadius: radius.sm,
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.sm,
	},
	actions: {
		flexDirection: "row",
		justifyContent: "flex-end",
		gap: spacing.sm,
	},
	button: {
		minWidth: 112,
		paddingHorizontal: spacing.lg,
		paddingVertical: spacing.sm,
		borderRadius: radius.full,
		alignItems: "center",
		justifyContent: "center",
	},
	cancelButton: {
		backgroundColor: colors.volume,
	},
	saveButton: {
		backgroundColor: colors.fucsia,
	},
	buttonText: {
		...text.button,
		color: colors.lighter,
	},
	pressed: {
		opacity: 0.8,
	},
	disabled: {
		opacity: 0.5,
	},
});
