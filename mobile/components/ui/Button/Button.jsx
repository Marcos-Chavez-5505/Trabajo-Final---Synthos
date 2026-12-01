import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { colors } from "../../../theme";
import { BUTTON_STYLES as styles } from "./Button.styles";

/**
 * Botón pill del design system.
 *
 * Variantes:
 * - `primary`: fondo Fucsia.
 * - `secondary`: fondo Volume.
 *
 * Usa solo tokens de `mobile/theme.js` (alto 40, radio full, colores y
 * opacidades). El estado `loading` conserva el ancho del label y muestra un
 * spinner encima, para que el botón no salte al guardar.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children Label del botón.
 * @param {() => void} props.onPress
 * @param {"primary"|"secondary"} [props.variant]
 * @param {boolean} [props.disabled]
 * @param {boolean} [props.loading]
 * @param {object|Array} [props.style] Estilo extra; puede pisar `alignSelf`.
 * @param {string} [props.accessibilityLabel] Si el label no es un string.
 * @param {string} [props.accessibilityHint]
 */
export default function Button({
	children,
	onPress,
	variant = "primary",
	disabled = false,
	loading = false,
	style,
	accessibilityLabel,
	accessibilityHint,
	...props
}) {
	const isPrimary = variant === "primary";
	const isDisabled = disabled || loading;
	const label =
		accessibilityLabel ??
		(typeof children === "string" ? children : undefined);

	return (
		<Pressable
			{...props}
			onPress={onPress}
			disabled={isDisabled}
			accessibilityRole="button"
			accessibilityLabel={label}
			accessibilityHint={accessibilityHint}
			accessibilityState={{ disabled: isDisabled, busy: loading }}
			style={({ pressed }) => [
				styles.base,
				isPrimary ? styles.primary : styles.secondary,
				pressed && !isDisabled && styles.pressed,
				isDisabled && styles.disabled,
				style,
			]}
		>
			<Text
				style={[styles.label, loading && styles.labelHidden]}
				numberOfLines={1}
			>
				{children}
			</Text>

			{loading ? (
				<View style={styles.loadingOverlay} pointerEvents="none">
					<ActivityIndicator size="small" color={colors.textPrimary} />
				</View>
			) : null}
		</Pressable>
	);
}
