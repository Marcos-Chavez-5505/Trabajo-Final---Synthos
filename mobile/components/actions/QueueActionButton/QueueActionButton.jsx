import { useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { AddToQueueIcon, CheckIcon } from "../../icons";
import { colors } from "../../../theme";
import { QUEUE_ACTION_BUTTON_STYLES as styles } from "./QueueActionButton.styles";

const FEEDBACK_MS = 1600;

/**
 * Botón de "añadir a la cola" con confirmación visual.
 * Presentacional: recibe `onAdd` (puede devolver `false` si no se pudo encolar).
 * Al agregar, cambia el ícono a ✓ por `FEEDBACK_MS` y anuncia el estado.
 *
 * @param {() => boolean|void} onAdd
 * @param {boolean} [disabled]
 */
export default function QueueActionButton({
	onAdd,
	label = "Añadir a la cola",
	disabled = false,
	style,
}) {
	const [added, setAdded] = useState(false);
	const timerRef = useRef(null);

	useEffect(() => () => clearTimeout(timerRef.current), []);

	function handlePress() {
		const result = onAdd?.();
		if (result === false) return;

		setAdded(true);
		clearTimeout(timerRef.current);
		timerRef.current = setTimeout(() => setAdded(false), FEEDBACK_MS);
	}

	const stateLabel = added ? "Añadida a la cola" : label;

	return (
		<Pressable
			onPress={handlePress}
			disabled={disabled}
			style={({ pressed }) => [
				styles.button,
				added && styles.buttonAdded,
				pressed && !disabled && styles.buttonPressed,
				disabled && styles.buttonDisabled,
				style,
			]}
			accessibilityRole="button"
			accessibilityLabel={stateLabel}
			accessibilityState={{ disabled }}
			hitSlop={8}
		>
			{added ? (
				<CheckIcon size={18} color={colors.textPrimary} />
			) : (
				<AddToQueueIcon size={18} color={colors.textPrimary} />
			)}
			<Text style={styles.srOnly}>{added ? "Añadida a la cola" : ""}</Text>
		</Pressable>
	);
}