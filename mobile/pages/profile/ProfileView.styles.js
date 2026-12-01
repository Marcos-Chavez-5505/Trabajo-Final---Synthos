import { StyleSheet } from "react-native";
import { colors, opacity, radius, spacing, text } from "../../theme";

// Espacio fijo para el mini-player del stack raíz (esté activo o no) más aire
// respecto de la base de la pantalla.
const SCROLL_BOTTOM_PADDING = spacing.xxl * 3 + spacing.xl;

export const PROFILE_STYLES = StyleSheet.create({
	scroll: {
		paddingBottom: SCROLL_BOTTOM_PADDING,
	},
	container: {
		flex: 1,
		backgroundColor: colors.surface,
		paddingTop: 60,
		paddingHorizontal: spacing.lg,
	},
	loadingContainer: {
		flex: 1,
		backgroundColor: colors.surface,
		justifyContent: "center",
		alignItems: "center",
	},
	bio: {
		...text.regular,
		color: colors.textPrimary,
		marginTop: spacing.lg,
	},
	recommendationsTitle: {
		...text.header3,
		color: colors.textPrimary,
		marginTop: spacing.xl,
		marginBottom: spacing.md,
	},
	menuButton: {
		padding: spacing.xs,
		borderRadius: radius.sm,
		alignSelf: "flex-start",
	},
	pressed: {
		opacity: opacity.muted,
	},
});
