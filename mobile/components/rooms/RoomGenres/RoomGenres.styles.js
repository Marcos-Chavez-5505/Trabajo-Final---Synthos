import { StyleSheet } from "react-native";
import { colors, spacing, radius, text, fontWeight } from "../../../theme";

export const ROOM_GENRES_STYLES = StyleSheet.create({
	list: {
		flexDirection: "row",
		flexWrap: "wrap",
		alignItems: "center",
		gap: spacing.sm,
	},
	pill: {
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.xs,
		borderRadius: radius.xl,
	},
	surface: {
		backgroundColor: colors.surface,
	},
	surfaceLight: {
		backgroundColor: colors.surfaceLight,
	},
	label: {
		...text.medium,
		color: colors.fucsia,
		fontWeight: fontWeight.bold,
	},
});
