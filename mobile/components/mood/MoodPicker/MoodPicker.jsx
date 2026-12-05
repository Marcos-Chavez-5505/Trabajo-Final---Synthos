import { Pressable, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { MOODS, MOOD_LABELS } from "@synthos/shared";
import { colors } from "../../../theme";
import {
	FaceAngryIcon,
	FaceHappyIcon,
	FaceNeutralIcon,
	FaceSadIcon,
} from "../../icons";
import { MOOD_PICKER_STYLES as styles } from "./MoodPicker.styles";

const MOOD_ICONS = {
	happy: FaceHappyIcon,
	neutral: FaceNeutralIcon,
	sad: FaceSadIcon,
	angry: FaceAngryIcon,
};

/**
 * Fila de estados de ánimo (paridad con la web): muestra el elegido resaltado
 * y deja corregirlo con un toque. Al presionar solo cambia el tono.
 *
 * @param {object} props
 * @param {(mood: string) => void} props.onPick
 * @param {string|null} [props.selectedMood]
 * @param {string|null} [props.title]
 */
export default function MoodPicker({ onPick, selectedMood = null, title = null }) {
	return (
		<Animated.View entering={FadeInDown.duration(300)} style={styles.container}>
			{title ? <Text style={styles.title}>{title}</Text> : null}

			<View style={styles.row} accessibilityRole="radiogroup">
				{MOODS.map((mood) => {
					const selected = mood === selectedMood;
					const Icon = MOOD_ICONS[mood];

					return (
						<Pressable
							key={mood}
							onPress={() => {
								if (!selected) onPick(mood);
							}}
							accessibilityRole="radio"
							accessibilityLabel={MOOD_LABELS[mood]}
							accessibilityState={{ selected, checked: selected }}
							style={[styles.option, selected && styles.optionSelected]}
						>
							{({ pressed }) => {
								const tint =
									selected || pressed ? colors.fucsia : colors.light;

								return (
									<>
										<Icon size={selected ? 48 : 36} color={tint} />
										<Text style={[styles.label, { color: tint }]}>
											{MOOD_LABELS[mood]}
										</Text>
									</>
								);
							}}
						</Pressable>
					);
				})}
			</View>
		</Animated.View>
	);
}
