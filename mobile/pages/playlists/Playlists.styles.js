import { StyleSheet } from "react-native";
import {
	colors,
	fontWeight,
	radius,
	spacing,
	text,
} from "../../theme";

export const PLAYLISTS_STYLES = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.surface,
		paddingTop: 60,
	},
	topBar: {
		paddingHorizontal: spacing.lg,
	},
	header: {
		paddingHorizontal: spacing.lg,
		marginBottom: spacing.xs,
	},
	titleRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		gap: spacing.md,
	},
	title: {
		...text.header3,
		color: colors.textPrimary,
	},
	floatingCreateButton: {
		position: "absolute",
		right: spacing.lg,
		bottom: spacing.lg,
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.sm,
		backgroundColor: colors.fucsia,
		borderRadius: radius.full,
		paddingVertical: spacing.md + spacing.xs,
		paddingHorizontal: spacing.xl,
		zIndex: 1,
	},
	floatingCreateIcon: {
		transform: [{ rotate: "45deg" }],
	},
	floatingCreateButtonText: {
		...text.large,
		color: colors.textPrimary,
		fontWeight: fontWeight.medium,
	},
	pressed: { opacity: 0.85 },
	tabsScroll: {
		flexGrow: 0,
		marginTop: spacing.md,
	},
	tabs: {
		flexDirection: "row",
		gap: spacing.sm,
	},
	tab: {
		backgroundColor: colors.surfaceLight,
		borderRadius: radius.full,
		paddingHorizontal: spacing.md,
		paddingVertical: 6,
	},
	tabActive: {
		backgroundColor: colors.primary,
	},
	tabText: {
		color: colors.textPrimary,
		fontWeight: fontWeight.regular,
		opacity: 0.7,
	},
	tabTextActive: {
		opacity: 1,
	},
	error: {
		...text.medium,
		color: colors.red,
		backgroundColor: colors.dangerBg,
		borderRadius: radius.card,
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.sm,
		marginTop: spacing.md,
	},
	list: {
		flexGrow: 1,
		paddingBottom: spacing.xxl,
		gap: spacing.md,
	},
	listFlex: {
		flex: 1,
	},
	gridRow: {
		gap: spacing.md,
		paddingHorizontal: spacing.lg,
	},
	cardCell: {
		flexBasis: "48%",
		flexGrow: 0,
		minWidth: 0,
	},
	state: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
		paddingHorizontal: spacing.xl,
	},
	emptyTitle: {
		...text.header4,
		color: colors.textPrimary,
		marginTop: spacing.md,
	},
	message: {
		...text.regular,
		color: colors.textMuted,
		textAlign: "center",
		marginTop: spacing.xs,
	},
});
