import { StyleSheet } from "react-native";
import { colors, fontWeight, radius, spacing, text } from "../../../theme";

export const ALBUM_DETAIL_STYLES = StyleSheet.create({
	container: {
		backgroundColor: colors.background,
		flex: 1,
	},
	content: {
		paddingHorizontal: spacing.lg,
		paddingTop: spacing.sm,
	},
	listContent: {
		paddingHorizontal: spacing.lg,
		paddingTop: spacing.sm,
	},

	// ── Top bar / back ─────────────────────────────────────────────────
	topBar: {
		alignItems: "center",
		flexDirection: "row",
		marginBottom: spacing.sm,
	},
	iconButton: {
		alignItems: "center",
		height: 40,
		justifyContent: "center",
		width: 40,
	},

	headerGlow: {
		position: "absolute",
		top: 0,
		left: -spacing.lg,
		right: -spacing.lg,
		bottom: 0,
	},

	// ── Cover ──────────────────────────────────────────────────────────
	coverWrapper: {
		alignSelf: "center",
		marginBottom: spacing.xl,
		marginTop: spacing.lg,
	},
	coverFallback: {
		alignItems: "center",
		backgroundColor: colors.surfaceLight,
		borderRadius: radius.card,
		height: 200,
		justifyContent: "center",
		width: 200,
	},

	// ── Meta del álbum ─────────────────────────────────────────────────
	kicker: {
		...text.medium,
		color: colors.fucsia,
		fontWeight: fontWeight.bold,
		textTransform: "uppercase",
	},
	name: {
		...text.header2,
		color: colors.textPrimary,
		marginTop: spacing.xs,
	},
	artistRow: {
		alignItems: "center",
		alignSelf: "flex-start",
		flexDirection: "row",
		gap: spacing.sm,
		marginTop: spacing.sm,
		maxWidth: "100%",
	},
	artistName: {
		...text.regular,
		color: colors.textMuted,
		flexShrink: 1,
	},
	artistNameLink: {
		color: colors.textPrimary,
	},
	actionsRow: {
		alignItems: "center",
		flexDirection: "row",
		justifyContent: "space-between",
		marginBottom: spacing.xxl,
		marginTop: spacing.lg,
		paddingRight: spacing.lg,
	},
	meta: {
		...text.medium,
		color: colors.textMuted,
	},
	actionButtons: {
		alignItems: "center",
		flexDirection: "row",
		gap: spacing.sm,
	},
	queueButton: {
		backgroundColor: "transparent",
	},
	playButton: {
		alignItems: "center",
		backgroundColor: colors.fucsia,
		borderRadius: radius.full,
		height: 56,
		justifyContent: "center",
		width: 56,
	},

	// ── Canciones ──────────────────────────────────────────────────────
	songsRow: {
		gap: spacing.md,
		marginBottom: spacing.lg,
	},

	// ── Estados ────────────────────────────────────────────────────────
	loadingContainer: {
		alignItems: "center",
		gap: spacing.sm,
		paddingVertical: spacing.xxl,
	},
	loadingText: {
		...text.regular,
		color: colors.textMuted,
	},
	errorPill: {
		backgroundColor: colors.salmon,
		borderRadius: radius.md,
		marginTop: spacing.xl,
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.sm,
	},
	errorText: {
		...text.medium,
		color: colors.textPrimary,
	},
	backButton: {
		alignSelf: "flex-start",
		backgroundColor: colors.surfaceLight,
		borderRadius: radius.full,
		marginTop: spacing.lg,
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.sm,
	},
	backButtonText: {
		...text.button,
		color: colors.textPrimary,
	},

	pressed: {
		opacity: 0.7,
	},
	disabled: {
		opacity: 0.4,
	},
});
