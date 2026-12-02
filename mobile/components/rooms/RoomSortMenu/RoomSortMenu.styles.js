import { StyleSheet } from "react-native";
import {
	colors,
	opacity,
	radius,
	spacing,
	text,
} from "../../../theme";

export const ROOM_SORT_MENU_STYLES = StyleSheet.create({
	container: {
		flexDirection: "row",
		alignItems: "center",
		flexWrap: "wrap",
		gap: spacing.sm,
		marginBottom: spacing.md,
	},
	label: {
		...text.regular,
		color: colors.textMuted,
	},
	trigger: {
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.xs,
		maxWidth: "100%",
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.sm,
		borderRadius: radius.full,
		backgroundColor: colors.volume,
	},
	triggerPressed: {
		opacity: opacity.muted,
	},
	triggerText: {
		...text.regular,
		color: colors.textPrimary,
		flexShrink: 1,
	},
});
