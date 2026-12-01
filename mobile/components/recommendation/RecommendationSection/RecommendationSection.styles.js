import { StyleSheet } from "react-native";
import {
	borderWidth,
	colors,
	radius,
	spacing,
	text,
} from "../../../theme";

export const RECOMMENDATION_SECTION_STYLES = StyleSheet.create({
	section: {
		width: "100%",
	},
	wideSection: {
		alignSelf: "center",
		maxWidth: 704,
	},
	list: {
		gap: spacing.md,
		marginTop: spacing.xl,
	},
	empty: {
		...text.regular,
		color: colors.textMuted,
		marginTop: spacing.xl,
	},
	errorCard: {
		marginTop: spacing.xl,
		padding: spacing.xl,
		gap: spacing.md,
		borderWidth: borderWidth.sm,
		borderColor: colors.volume,
		borderRadius: radius["2xl"],
	},
	errorText: {
		...text.regular,
		color: colors.textMuted,
	},
	skeletons: {
		gap: spacing.md,
		marginTop: spacing.xl,
	},
	skeletonCard: {
		padding: spacing.xl,
		borderWidth: borderWidth.sm,
		borderColor: colors.volume,
		borderRadius: radius["2xl"],
	},
	skeletonAuthor: {
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.lg,
	},
	skeletonAvatar: {
		width: spacing.xxl * 2,
		height: spacing.xxl * 2,
		borderRadius: radius.full,
		backgroundColor: colors.volume,
	},
	skeletonName: {
		width: "25%",
		height: spacing.lg,
		borderRadius: radius.sm,
		backgroundColor: colors.volume,
	},
	skeletonMessage: {
		width: "66%",
		height: spacing.lg,
		borderRadius: radius.sm,
		backgroundColor: colors.volume,
		marginTop: spacing.lg + spacing.xs,
	},
});
