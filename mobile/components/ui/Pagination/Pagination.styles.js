import { StyleSheet } from "react-native";
import { colors, opacity, radius, sizes, spacing, text } from "../../../theme";

export const PAGINATION_STYLES = StyleSheet.create({
	container: {
		alignItems: "center",
		flexDirection: "row",
		gap: spacing.xs,
		justifyContent: "center",
		marginTop: spacing.lg,
		paddingHorizontal: spacing.sm,
	},
	arrowButton: {
		alignItems: "center",
		borderRadius: radius.full,
		flexDirection: "row",
		gap: spacing.xs,
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.sm,
	},
	arrowLabel: {
		...text.button,
		color: colors.textPrimary,
	},
	pagesScroll: {
		flexGrow: 0,
		flexShrink: 1,
	},
	pages: {
		alignItems: "center",
		flexDirection: "row",
		gap: spacing.xs,
		paddingHorizontal: spacing.xs,
	},
	pageButton: {
		alignItems: "center",
		backgroundColor: colors.surfaceLight,
		borderRadius: radius.md,
		height: sizes.buttonHeight,
		justifyContent: "center",
		minWidth: sizes.buttonHeight,
		paddingHorizontal: spacing.sm,
	},
	pageButtonActive: {
		backgroundColor: colors.fucsia,
	},
	pageLabel: {
		...text.medium,
		color: colors.textPrimary,
	},
	pageLabelActive: {
		...text.medium,
		color: colors.textPrimary,
		fontWeight: "700",
	},
	ellipsis: {
		alignItems: "center",
		height: sizes.buttonHeight,
		justifyContent: "center",
		minWidth: sizes.buttonHeight,
	},
	ellipsisText: {
		...text.medium,
		color: colors.textMuted,
	},
	pressed: {
		opacity: 0.85,
	},
	disabled: {
		opacity: opacity.disabled,
	},
});