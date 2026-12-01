import { useState } from "react";
import { PixelRatio, Pressable, Text, View } from "react-native";
import MenuSheet from "../../ui/MenuSheet";
import { lineHeight, spacing } from "../../../theme";
import { PROFILE_BIO_STYLES as styles } from "./ProfileBio.styles";

const MAX_LINES = 3;

/**
 * Bio del perfil: máximo 3 líneas y "Ver más" solo si el texto se truncó.
 *
 * La copia visible usa `numberOfLines`; además se mide una copia oculta sin
 * límite de líneas con `onTextLayout`. La copia oculta es el plan B para las
 * plataformas donde `onTextLayout` sobre el texto recortado solo informa las
 * líneas visibles. Si `onTextLayout` no dispara, se usa el alto medido por
 * `onLayout` como último fallback.
 *
 * La medición guarda el texto al que corresponde (`measurement.text`), así al
 * cambiar la bio no hace falta resetear estado desde un efecto.
 *
 * @param {object} props
 * @param {string|null|undefined} props.bio
 * @param {object|Array} [props.style] Estilo del contenedor (ancho, márgenes).
 */
export default function ProfileBio({ bio, style }) {
	const text = bio?.trim() ?? "";
	const [measurement, setMeasurement] = useState({
		text,
		truncated: false,
		hasLineMetrics: false,
	});
	const [open, setOpen] = useState(false);

	if (!text) return null;

	const truncated =
		measurement.text === text ? measurement.truncated : false;

	// Se mide lo mismo que se ve (con comillas) para que el ancho sea exacto.
	const displayText = `“${text}”`;

	function currentMeasurement(previous) {
		return previous.text === text
			? previous
			: { text, truncated: false, hasLineMetrics: false };
	}

	function handleVisibleTextLayout(event) {
		const lines = event.nativeEvent?.lines?.length ?? 0;
		if (lines <= MAX_LINES) return;

		setMeasurement((previous) => {
			const current = currentMeasurement(previous);
			return current.truncated
				? current
				: { ...current, truncated: true };
		});
	}

	function handleMeasureTextLayout(event) {
		const lines = event.nativeEvent?.lines?.length ?? 0;
		if (lines === 0) return;

		setMeasurement((previous) => ({
			...currentMeasurement(previous),
			hasLineMetrics: true,
			truncated: lines > MAX_LINES,
		}));
	}

	function handleMeasureHeight(event) {
		setMeasurement((previous) => {
			const current = currentMeasurement(previous);
			if (current.hasLineMetrics) return current;

			const fontScale = PixelRatio.getFontScale?.() ?? 1;
			const maxHeight =
				lineHeight.regular * MAX_LINES * fontScale + 1;
			const nextTruncated =
				event.nativeEvent.layout.height > maxHeight;

			return nextTruncated === current.truncated
				? current
				: { ...current, truncated: nextTruncated };
		});
	}

	return (
		<View style={[styles.container, style]}>
			<Text
				style={styles.text}
				numberOfLines={MAX_LINES}
				ellipsizeMode="tail"
				onTextLayout={handleVisibleTextLayout}
			>
				{displayText}
			</Text>

			<View
				style={styles.measure}
				pointerEvents="none"
				accessible={false}
				aria-hidden
				accessibilityElementsHidden
				importantForAccessibility="no-hide-descendants"
			>
				<Text
					style={styles.text}
					onTextLayout={handleMeasureTextLayout}
					onLayout={handleMeasureHeight}
				>
					{displayText}
				</Text>
			</View>

			{truncated ? (
				<Pressable
					onPress={() => setOpen(true)}
					style={({ pressed }) => [
						styles.seeMoreButton,
						pressed && styles.pressed,
					]}
					accessibilityRole="button"
					accessibilityLabel="Ver biografía completa"
					hitSlop={spacing.sm}
				>
					<Text style={styles.seeMore}>Ver más</Text>
				</Pressable>
			) : null}

			<MenuSheet
				open={open}
				onClose={() => setOpen(false)}
				title="Biografía"
				scrollable
				snapPoints={["55%", "85%"]}
			>
				<Text style={styles.fullText}>{text}</Text>
			</MenuSheet>
		</View>
	);
}
