import { StyleSheet } from "react-native";
import {
        colors,
        spacing,
        fontSize,
        lineHeight,
        fontWeight,
        radius,
} from "../../theme";

export const HOME_STYLES = StyleSheet.create({
        container: {
                flex: 1,
                backgroundColor: colors.surface,
                paddingTop: 60,
                paddingHorizontal: spacing.lg,
        },
        greeting: {
                color: colors.textPrimary,
                fontSize: fontSize.header2,
                lineHeight: lineHeight.header2,
                fontWeight: fontWeight.bold,
                marginTop: spacing.lg,
        },
        sectionTitle: {
                color: colors.textPrimary,
                fontSize: fontSize.header4,
                lineHeight: lineHeight.header4,
                fontWeight: fontWeight.bold,
                marginTop: spacing.xl,
                marginBottom: spacing.md,
        },
        errorText: {
                color: colors.textMuted,
                fontSize: fontSize.regular,
                lineHeight: lineHeight.regular,
        },
        retryText: {
                color: colors.textPrimary,
                fontSize: fontSize.regular,
                lineHeight: lineHeight.regular,
                fontWeight: fontWeight.medium,
                marginTop: spacing.md,
                paddingVertical: spacing.sm,
                paddingHorizontal: spacing.md,
                backgroundColor: colors.surfaceLight,
                borderRadius: radius.md,
                alignSelf: "flex-start",
        },
        carousel: {
                paddingBottom: spacing.sm,
        },
        carouselContent: {
                gap: spacing.md,
                paddingRight: spacing.lg,
        },
});