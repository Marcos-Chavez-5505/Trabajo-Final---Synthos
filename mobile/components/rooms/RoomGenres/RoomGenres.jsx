import { Text, View } from "react-native";
import { ROOM_GENRES_STYLES as styles } from "./RoomGenres.styles";

/**
 * Píldoras con los géneros de la sala, con wrap si no entran.
 *
 * @param {object} props
 * @param {string[]} [props.genres]
 * @param {"surface"|"surfaceLight"} [props.surface] Fondo de cada píldora:
 *   `surfaceLight` sobre el fondo de página, `surface` sobre una tarjeta.
 */
export default function RoomGenres({ genres, surface = "surface" }) {
	if (!Array.isArray(genres) || genres.length === 0) return null;

	return (
		<View style={styles.list}>
			{genres.map((genre) => (
				<View key={genre} style={[styles.pill, styles[surface]]}>
					<Text style={styles.label}>{genre}</Text>
				</View>
			))}
		</View>
	);
}
