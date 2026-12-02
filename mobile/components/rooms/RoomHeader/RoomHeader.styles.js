import { StyleSheet } from "react-native";
import {
	colors,
	spacing,
	radius,
	borderWidth,
	text,
	fontWeight,
} from "../../../theme";

export const ROOM_HEADER_STYLES = StyleSheet.create({
	container: {
		minWidth: 0,
	},
	topRow: {
		flexDirection: "row",
		alignItems: "flex-start",
		gap: spacing.md,
	},
	cover: {
		width: 96,
		height: 96,
		borderRadius: radius.lg,
		backgroundColor: colors.light,
		alignItems: "center",
		justifyContent: "center",
	},
	info: {
		flex: 1,
		minWidth: 0,
		gap: spacing.xs,
	},
	code: {
		...text.regular,
		color: colors.textPrimary,
		alignSelf: "flex-start",
		marginTop: spacing.sm,
	},
	codeValue: {
		color: colors.fucsia,
		fontWeight: fontWeight.bold,
	},
	private: {
		...text.medium,
		color: colors.textMuted,
	},
	name: {
		...text.header3,
		color: colors.textPrimary,
	},
	host: {
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.sm,
		marginTop: spacing.xs,
		minWidth: 0,
	},
	hostAvatar: {
		position: "relative",
		flexShrink: 0,
	},
	crownBadge: {
		position: "absolute",
		top: -spacing.xs,
		right: -spacing.xs,
		width: 18,
		height: 18,
		borderRadius: radius.full,
		backgroundColor: colors.salmon,
		borderWidth: borderWidth.md,
		borderColor: colors.surface,
		alignItems: "center",
		justifyContent: "center",
	},
	hostText: {
		flex: 1,
		minWidth: 0,
	},
	hostName: {
		...text.regular,
		color: colors.textPrimary,
		includeFontPadding: false,
		textAlignVertical: "center",
	},
	iconButton: {
		padding: spacing.xs,
		borderRadius: radius.sm,
	},
	pressed: {
		opacity: 0.75,
	},
	disabled: {
		opacity: 0.5,
	},
	genres: {
		marginTop: spacing.md,
	},
	description: {
		...text.regular,
		color: colors.textMuted,
		marginTop: spacing.sm,
	},
});
