import { StyleSheet } from "react-native";
import { colors, opacity, radius, spacing, text } from "../../theme";

// Ancho máximo del bloque de la cámara (web: max-w-md).
const CAMERA_MAX_WIDTH = 448;

export const MOOD_STYLES = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.background,
	},
	content: {
		paddingHorizontal: spacing.lg,
		paddingTop: spacing.md,
		paddingBottom: spacing.xxl,
	},
	title: {
		...text.header3,
		color: colors.textPrimary,
		textAlign: "center",
	},
	cameraSection: {
		width: "100%",
		maxWidth: CAMERA_MAX_WIDTH,
		alignSelf: "center",
		alignItems: "center",
		marginTop: spacing.xl,
	},
	privacy: {
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.xs,
		marginTop: spacing.md,
	},
	privacyText: {
		...text.medium,
		color: colors.lightMuted,
	},
	retry: {
		alignSelf: "center",
		marginTop: spacing.xl,
		paddingHorizontal: spacing.lg,
		paddingVertical: spacing.sm,
		borderRadius: radius.sm,
		backgroundColor: colors.volume,
	},
	retryText: {
		...text.regular,
		color: colors.textPrimary,
	},
	pressed: {
		opacity: opacity.subtle,
	},
});
