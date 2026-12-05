import { useState } from "react";
import { Text, View } from "react-native";
import { MOOD_LABELS, usePlayer } from "@synthos/shared";
import SongRow from "../../cards/SongRow/SongRow";
import Pagination from "../../ui/Pagination/Pagination";
import { MOOD_RESULTS_STYLES as styles } from "./MoodResults.styles";

const PAGE_SIZE = 6;

/**
 * Canciones para el estado de ánimo elegido (paridad con la web).
 *
 * La paginación es local: el service devuelve una muestra al azar de hasta 20
 * canciones de una vez. La cola del reproductor se arma con la lista completa.
 *
 * @param {object} props
 * @param {string|null} props.mood
 * @param {Array<object>} props.songs
 * @param {() => void} [props.onPageChange] Para llevar la vista al inicio de
 *   la lista al cambiar de página.
 */
export default function MoodResults({ mood, songs, onPageChange }) {
	const { playSongs, addToQueue, roomMode } = usePlayer();
	const [requestedPage, setRequestedPage] = useState(1);

	const totalPages = Math.max(Math.ceil(songs.length / PAGE_SIZE), 1);
	const page = Math.min(requestedPage, totalPages);
	const start = (page - 1) * PAGE_SIZE;
	const visible = songs.slice(start, start + PAGE_SIZE);

	const goToPage = (next) => {
		if (next < 1 || next > totalPages || next === page) return;
		setRequestedPage(next);
		onPageChange?.();
	};

	return (
		<View style={styles.container}>
			<Text style={styles.title} accessibilityRole="header">
				Canciones
				{mood ? <Text style={styles.titleMood}> · {MOOD_LABELS[mood]}</Text> : null}
			</Text>

			{songs.length === 0 ? (
				<Text style={styles.empty}>Todavía no hay canciones para este ánimo.</Text>
			) : (
				<>
					<View style={styles.list}>
						{visible.map((song, index) => (
							<SongRow
								key={song.id}
								song={song}
								onPress={() =>
									playSongs(songs, start + index, {
										type: "mood",
										label: mood ? MOOD_LABELS[mood] : null,
									})
								}
								onAddToQueue={addToQueue}
								addToQueueDisabled={roomMode}
							/>
						))}
					</View>

					{totalPages > 1 ? (
						<Pagination page={page} totalPages={totalPages} onPageChange={goToPage} />
					) : null}
				</>
			)}
		</View>
	);
}
