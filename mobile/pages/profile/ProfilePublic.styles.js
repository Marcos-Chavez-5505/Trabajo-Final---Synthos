import { StyleSheet } from "react-native";
import { colors, spacing, text } from "../../theme";

// Espacio fijo para el mini-player del stack raíz (esté activo o no) más aire
// respecto de la base de la pantalla.
const SCROLL_BOTTOM_PADDING = spacing.xxl * 3 + spacing.xl;

export const PROFILE_PUBLIC_STYLES = StyleSheet.create({
	scroll: {
		paddingBottom: SCROLL_BOTTOM_PADDING,
	},
	actionsSection: {
		marginTop: spacing.xxl,
	},
	actionsRow: {
		flexDirection: "row",
		flexWrap: "wrap",
		alignItems: "flex-start",
		gap: spacing.md,
	},
	followButton: {
		width: spacing.xxl * 4,
	},
	recommendColumn: {
		flexGrow: 1,
		flexShrink: 1,
		minWidth: spacing.xxl * 5 + spacing.xl,
		alignItems: "center",
	},
	recommendButton: {
		alignSelf: "stretch",
		paddingHorizontal: spacing.lg,
	},
	noticeSlot: {
		minHeight: spacing.xxl,
		alignSelf: "stretch",
		alignItems: "center",
		justifyContent: "center",
		marginTop: spacing.xs,
		paddingHorizontal: spacing.xs,
	},
	notice: {
		...text.medium,
		color: colors.textMuted,
		textAlign: "center",
	},
	noticeSuccess: {
		color: colors.fucsia,
	},
	message: {
		...text.regular,
		color: colors.textMuted,
	},
});
