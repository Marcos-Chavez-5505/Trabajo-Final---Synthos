import { Pressable } from "react-native";
import { ArrowLeftIcon } from "../../icons";
import { colors, spacing } from "../../../theme";
import { BACK_BUTTON_STYLES as styles } from "./BackButton.styles";

/**
 * Botón redondo para volver.
 *
 * Fondo Volume, ícono `left_arrow` del catálogo y safe hit area. Es
 * presentacional: la navegación la decide quien lo usa.
 *
 * @param {object} props
 * @param {() => void} props.onPress
 * @param {string} [props.accessibilityLabel]
 * @param {object|Array} [props.style]
 */
export default function BackButton({
	onPress,
	accessibilityLabel = "Volver",
	style,
}) {
	return (
		<Pressable
			onPress={onPress}
			style={({ pressed }) => [
				styles.button,
				pressed && styles.pressed,
				style,
			]}
			accessibilityRole="button"
			accessibilityLabel={accessibilityLabel}
			hitSlop={spacing.sm}
		>
			<ArrowLeftIcon size={20} color={colors.lighter} />
		</Pressable>
	);
}
