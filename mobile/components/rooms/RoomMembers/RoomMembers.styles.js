import { StyleSheet } from "react-native";
import {
	colors,
	spacing,
	radius,
	borderWidth,
	fontWeight,
	text,
} from "../../../theme";

export const ROOM_MEMBERS_STYLES = StyleSheet.create({
	container: {
		backgroundColor: colors.surfaceLight,
		borderRadius: radius.card,
		padding: spacing.lg,
	},
	titleRow: {
		flexDirection: "row",
		alignItems: "baseline",
		justifyContent: "space-between",
		gap: spacing.sm,
	},
	title: {
		...text.header3,
		color: colors.textPrimary,
	},
	titleCount: {
		...text.regular,
		color: colors.fucsia,
		fontWeight: fontWeight.bold,
	},
	list: {
		marginTop: spacing.md,
		gap: spacing.sm,
	},
	row: {
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.md,
		padding: spacing.xs,
	},
	person: {
		flex: 1,
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.md,
		minWidth: 0,
	},
	avatarWrapper: {
		position: "relative",
		flexShrink: 0,
	},
	onlineDot: {
		position: "absolute",
		right: -1,
		bottom: -1,
		width: 12,
		height: 12,
		borderRadius: radius.full,
		borderWidth: borderWidth.md,
		borderColor: colors.surfaceLight,
	},
	onlineDotActive: {
		backgroundColor: "#22c55e",
	},
	onlineDotInactive: {
		backgroundColor: colors.plaster,
	},
	name: {
		...text.regular,
		color: colors.textPrimary,
		flex: 1,
		minWidth: 0,
	},
	self: {
		...text.medium,
		color: colors.textMuted,
	},
	offline: {
		opacity: 0.6,
	},
	menuButton: {
		padding: spacing.xs,
		borderRadius: radius.sm,
		flexShrink: 0,
	},
	freeSlots: {
		marginTop: spacing.md,
		flexDirection: "row",
		flexWrap: "wrap",
		alignItems: "center",
		gap: spacing.sm,
	},
	freeSlot: {
		width: 40,
		height: 40,
		borderRadius: radius.full,
		borderWidth: borderWidth.md,
		borderStyle: "dashed",
		borderColor: colors.wall,
	},
	freeSlotsLabel: {
		...text.medium,
		color: colors.textMuted,
		marginLeft: spacing.xs,
	},
	empty: {
		marginTop: spacing.md,
		alignItems: "center",
		gap: spacing.md,
	},
	emptyCopy: {
		alignItems: "center",
		gap: spacing.xs,
	},
	emptyText: {
		...text.regular,
		color: colors.textMuted,
		textAlign: "center",
	},
	emptyTitle: {
		fontWeight: fontWeight.bold,
	},
	emptyCode: {
		color: colors.fucsia,
		fontWeight: fontWeight.bold,
	},
	copyButton: {
		backgroundColor: colors.volume,
		borderRadius: radius.lg,
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.sm,
	},
	copyLabel: {
		...text.regular,
		color: colors.textPrimary,
		fontWeight: fontWeight.bold,
	},
	pressed: {
		opacity: 0.75,
	},
});
