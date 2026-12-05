import { StyleSheet } from "react-native";
import { borderWidth, colors, radius, spacing, text, withAlpha } from "../../../theme";

export const MOOD_PICKER_STYLES = StyleSheet.create({
	container: {
		marginTop: spacing.xl,
		alignItems: "center",
		gap: spacing.md,
	},
	title: {
		...text.medium,
		color: colors.lightMuted,
		textAlign: "center",
	},
	row: {
		flexDirection: "row",
		alignItems: "flex-end",
		alignSelf: "stretch",
		gap: spacing.sm,
	},
	// Las cuatro opciones reparten el ancho: entran en pantallas angostas.
	option: {
		flex: 1,
		alignItems: "center",
		gap: spacing.sm,
		paddingVertical: spacing.md,
		borderRadius: radius.lg,
		borderWidth: borderWidth.sm,
		borderColor: "transparent",
		backgroundColor: withAlpha(colors.volume, 0.6),
	},
	optionSelected: {
		borderColor: colors.fucsia,
		backgroundColor: colors.volume,
	},
	label: {
		...text.medium,
	},
});
