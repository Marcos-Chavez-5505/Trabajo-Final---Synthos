import { StyleSheet } from "react-native";
import { borderWidth, colors, opacity, radius, sizes, spacing, text } from "../../../theme";

const SHUTTER_SIZE = 64;
const SHUTTER_CORE_SIZE = 44;

// Cuadro de la cámara: cuadrado de bordes redondeados (web: aspect-square
// rounded-3xl Volume border-(--ds-shadow)), con los controles encima.
export const MOOD_CAMERA_STYLES = StyleSheet.create({
	frame: {
		width: "100%",
		aspectRatio: 1,
		borderRadius: radius.xl,
		borderWidth: borderWidth.sm,
		borderColor: colors.shadow,
		backgroundColor: colors.volume,
		overflow: "hidden",
	},
	webViewContainer: {
		...StyleSheet.absoluteFill,
		backgroundColor: "transparent",
	},
	webView: {
		flex: 1,
		backgroundColor: "transparent",
	},
	hidden: {
		opacity: 0,
	},
	idleButton: {
		...StyleSheet.absoluteFill,
		alignItems: "center",
		justifyContent: "center",
	},
	disabled: {
		opacity: opacity.disabled,
	},
	pressed: {
		opacity: opacity.subtle,
	},
	pulse: {
		...StyleSheet.absoluteFill,
		borderRadius: radius.xl,
		borderWidth: borderWidth.md,
		borderColor: colors.fucsia,
	},
	closeButton: {
		position: "absolute",
		top: spacing.md,
		right: spacing.md,
		width: sizes.buttonHeight,
		height: sizes.buttonHeight,
		borderRadius: radius.full,
		backgroundColor: colors.scrimDark,
		alignItems: "center",
		justifyContent: "center",
		zIndex: 2,
	},
	shutter: {
		position: "absolute",
		bottom: spacing.lg,
		alignSelf: "center",
		width: SHUTTER_SIZE,
		height: SHUTTER_SIZE,
		borderRadius: radius.full,
		borderWidth: 4,
		borderColor: colors.lighter,
		backgroundColor: colors.scrimDark,
		alignItems: "center",
		justifyContent: "center",
		zIndex: 2,
	},
	shutterCore: {
		width: SHUTTER_CORE_SIZE,
		height: SHUTTER_CORE_SIZE,
		borderRadius: radius.full,
		backgroundColor: colors.fucsia,
	},
	shutterCoreDisabled: {
		opacity: opacity.disabled,
	},
	shutterSpinner: {
		position: "absolute",
	},
	status: {
		position: "absolute",
		alignSelf: "center",
		backgroundColor: colors.volume,
		borderRadius: radius.full,
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.xs,
		zIndex: 1,
	},
	statusTop: {
		top: spacing.lg,
	},
	statusBottom: {
		bottom: spacing.xl,
	},
	statusText: {
		...text.medium,
		color: colors.light,
	},
});
