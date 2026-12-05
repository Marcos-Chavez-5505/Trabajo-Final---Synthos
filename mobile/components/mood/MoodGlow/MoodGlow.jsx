import { StyleSheet } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";
import { colors } from "../../../theme";

// Mismos pares que el halo de la web (MoodPage): color principal al centro y
// un acento arriba a la derecha.
const MOOD_GLOWS = {
	happy: { main: colors.yellow, accent: colors.fucsia },
	sad: { main: colors.wall, accent: colors.plaster },
	angry: { main: colors.red, accent: colors.salmon },
	neutral: { main: colors.shadow, accent: colors.volume },
};

/**
 * Halo de fondo según el estado de ánimo. Va detrás del contenido de la
 * pantalla y aparece con un fundido al cambiar de emoción.
 *
 * @param {{ mood: string|null }} props
 */
export default function MoodGlow({ mood }) {
	const glow = mood ? MOOD_GLOWS[mood] : null;
	if (!glow) return null;

	return (
		<Animated.View
			key={mood}
			entering={FadeIn.duration(900)}
			exiting={FadeOut.duration(600)}
			pointerEvents="none"
			style={StyleSheet.absoluteFill}
		>
			<Svg width="100%" height="100%">
				<Defs>
					<RadialGradient id="mood-main" cx="50%" cy="30%" r="65%">
						<Stop offset="0" stopColor={glow.main} stopOpacity={0.55} />
						<Stop offset="1" stopColor={glow.main} stopOpacity={0} />
					</RadialGradient>
					<RadialGradient id="mood-accent" cx="80%" cy="10%" r="55%">
						<Stop offset="0" stopColor={glow.accent} stopOpacity={0.4} />
						<Stop offset="1" stopColor={glow.accent} stopOpacity={0} />
					</RadialGradient>
				</Defs>
				<Rect width="100%" height="100%" fill="url(#mood-main)" />
				<Rect width="100%" height="100%" fill="url(#mood-accent)" />
			</Svg>
		</Animated.View>
	);
}
