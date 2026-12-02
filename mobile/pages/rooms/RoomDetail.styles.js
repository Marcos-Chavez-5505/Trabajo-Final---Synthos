import { StyleSheet } from "react-native";
import { colors, spacing, radius, fontSize } from "../../theme";

export const ROOM_DETAIL_STYLES = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: colors.surface,
		paddingTop: 60,
	},
	scroll: {
		paddingHorizontal: spacing.lg,
		paddingBottom: spacing.xxl,
		gap: spacing.lg,
	},
	loadingContainer: {
		flex: 1,
		backgroundColor: colors.surface,
		justifyContent: "center",
		alignItems: "center",
	},
	backButton: {
		alignSelf: "flex-start",
	},
	backButtonText: {
		color: colors.textMuted,
		fontSize: fontSize.medium,
	},
	errorBox: {
		backgroundColor: colors.dangerBg,
		paddingHorizontal: spacing.md,
		paddingVertical: spacing.sm,
		borderRadius: radius.sm,
		gap: spacing.sm,
	},
	errorText: {
		color: colors.red,
		fontSize: fontSize.medium,
	},
});
