import { StyleSheet } from "react-native";
import { borderWidth, colors, radius, spacing, text } from "../../../theme";

export const PROFILE_HEADER_STYLES = StyleSheet.create({
	headerWide: {
		width: "100%",
		maxWidth: 1024,
		alignSelf: "center",
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.xxl,
	},
	infoWide: {
		flex: 1,
		minWidth: 0,
	},
	metaRow: {
		flexDirection: "row",
		alignItems: "flex-start",
		justifyContent: "space-between",
		gap: spacing.xl,
		marginTop: spacing.lg,
	},
	identityRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.lg,
	},
	namePhone: {
		...text.header2,
		color: colors.textPrimary,
		flex: 1,
		minWidth: 0,
	},
	nameWide: {
		...text.header1,
		color: colors.textPrimary,
		minWidth: 0,
		flexShrink: 1,
	},
	bioPhone: {
		marginTop: spacing.md,
	},
	bioWide: {
		maxWidth: spacing.xxl * 10,
		flexShrink: 1,
	},
	hostRating: {
		marginTop: spacing.md,
	},
	avatarRing: {
		borderWidth: borderWidth.lg,
		borderColor: colors.surfaceLight,
		borderRadius: radius.full,
		alignItems: "center",
		justifyContent: "center",
	},
	avatarRingPhone: {
		width: spacing.xxl * 4 + borderWidth.lg * 2,
		height: spacing.xxl * 4 + borderWidth.lg * 2,
	},
	avatarRingWide: {
		width: spacing.xxl * 5 + borderWidth.lg * 2,
		height: spacing.xxl * 5 + borderWidth.lg * 2,
	},
	separator: {
		borderTopWidth: borderWidth.sm,
		borderTopColor: colors.wall,
		marginTop: spacing.xxl + spacing.sm,
	},
});
