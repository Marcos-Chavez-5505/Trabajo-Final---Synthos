import { StyleSheet } from "react-native";
import {
	colors,
	opacity,
	radius,
	sizes,
	spacing,
	text,
} from "../../../theme";

export const RECOMMEND_SONG_STYLES = StyleSheet.create({
	content: {
		gap: spacing.md,
	},
	searchStep: {
		gap: spacing.sm,
	},
	searchBox: {
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.sm,
		minHeight: sizes.buttonHeight,
		paddingHorizontal: spacing.md,
		borderRadius: radius.full,
		backgroundColor: colors.volume,
	},
	searchInput: {
		flex: 1,
		minHeight: sizes.buttonHeight,
		paddingVertical: spacing.sm,
		...text.regular,
		color: colors.textPrimary,
	},
	clearButton: {
		padding: spacing.xs,
	},
	results: {
		gap: spacing.xs,
		marginTop: spacing.xs,
	},
	resultRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.md,
		padding: spacing.sm,
		borderRadius: radius.md,
	},
	resultCover: {
		width: sizes.buttonHeight,
		height: sizes.buttonHeight,
		borderRadius: radius.md,
	},
	coverFallback: {
		backgroundColor: colors.volume,
	},
	resultText: {
		flex: 1,
		minWidth: 0,
	},
	resultTitle: {
		...text.regular,
		color: colors.textPrimary,
	},
	resultArtist: {
		...text.medium,
		color: colors.textMuted,
	},
	empty: {
		...text.medium,
		color: colors.textMuted,
		textAlign: "center",
		paddingVertical: spacing.xl,
	},
	pressed: {
		opacity: opacity.subtle,
	},
	disabled: {
		opacity: opacity.disabled,
	},
	selectedCard: {
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.md,
		padding: spacing.md,
		borderRadius: radius["2xl"],
		backgroundColor: colors.volume,
	},
	selectedCover: {
		width: spacing.xxl + spacing.xl,
		height: spacing.xxl + spacing.xl,
		borderRadius: radius.lg,
	},
	selectedText: {
		flex: 1,
		minWidth: 0,
	},
	selectedTitle: {
		...text.regular,
		color: colors.textPrimary,
	},
	selectedArtist: {
		...text.medium,
		color: colors.textMuted,
	},
	changeButton: {
		paddingHorizontal: spacing.sm,
		paddingVertical: spacing.xs,
		borderRadius: radius.sm,
	},
	changeText: {
		...text.medium,
		color: colors.fucsia,
	},
	label: {
		...text.medium,
		color: colors.textMuted,
	},
	messageInput: {
		minHeight: spacing.xxl * 3,
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.sm,
		borderRadius: radius.md,
		backgroundColor: colors.volume,
		...text.regular,
		color: colors.textPrimary,
		textAlignVertical: "top",
	},
	counter: {
		...text.medium,
		color: colors.textMuted,
		textAlign: "right",
	},
	counterAccent: {
		color: colors.fucsia,
	},
	footer: {
		flexDirection: "row",
		justifyContent: "flex-end",
		gap: spacing.sm,
		marginTop: spacing.sm,
	},
});
