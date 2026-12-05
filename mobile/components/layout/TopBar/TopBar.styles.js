import { StyleSheet } from "react-native";
import { colors, fontSize, spacing } from "../../../theme";

export const TOP_BAR_STYLES = StyleSheet.create({
	container: {
		alignItems: "center",
		flexDirection: "row",
		marginBottom: spacing.lg,
	},
	identity: {
		alignItems: "center",
		flex: 1,
		flexDirection: "row",
		gap: spacing.md,
	},
	actions: {
		alignItems: "center",
		flexDirection: "row",
		gap: 10,
		marginLeft: 24,
	},
	actionButton: {
		alignItems: "center",
		backgroundColor: colors.border,
		borderRadius: 20,
		height: 40,
		justifyContent: "center",
		width: 40,
	},
	badge: {
		alignItems: "center",
		backgroundColor: colors.fucsia,
		borderRadius: 10,
		height: 20,
		justifyContent: "center",
		minWidth: 20,
		paddingHorizontal: 4,
		position: "absolute",
		left: -4,
		bottom: -4,
	},
	badgeText: {
		color: "#fff",
		fontSize: fontSize.medium,
		fontWeight: "700",
	},
});
