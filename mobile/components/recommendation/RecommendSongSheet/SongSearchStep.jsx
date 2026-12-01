import {
	ActivityIndicator,
	Image,
	Pressable,
	Text,
	View,
} from "react-native";
import { BottomSheetTextInput } from "../../ui/BottomSheet/BottomSheet";
import { CloseIcon, SearchIcon } from "../../icons";
import { colors, spacing } from "../../../theme";
import { RECOMMEND_SONG_STYLES as styles } from "./RecommendSongSheet.styles";

/**
 * Paso 1: búsqueda y selección de canción.
 *
 * No usa una lista scrolleable propia: los resultados viven en el scroll del
 * sheet para no anidar scrolls verticales.
 *
 * @param {object} props
 * @param {string} props.query
 * @param {(value: string) => void} props.onQueryChange
 * @param {Array<object>} props.items
 * @param {boolean} props.loading
 * @param {string|null} props.error
 * @param {(song: object) => void} props.onPick
 */
export default function SongSearchStep({
	query,
	onQueryChange,
	items,
	loading,
	error,
	onPick,
}) {
	const hasQuery = query.trim().length > 0;
	const hasResults = !error && items.length > 0;

	return (
		<View style={styles.searchStep}>
			<View style={styles.searchBox}>
				<SearchIcon size={18} color={colors.textMuted} />

				<BottomSheetTextInput
					autoFocus
					style={styles.searchInput}
					value={query}
					onChangeText={onQueryChange}
					placeholder="Buscar canción o artista…"
					placeholderTextColor={colors.placeholder}
					accessibilityLabel="Buscar canción o artista"
					autoCapitalize="none"
					autoCorrect={false}
				/>

				{loading ? (
					<ActivityIndicator size="small" color={colors.textMuted} />
				) : query ? (
					<Pressable
						onPress={() => onQueryChange("")}
						style={({ pressed }) => [
							styles.clearButton,
							pressed && styles.pressed,
						]}
						accessibilityRole="button"
						accessibilityLabel="Borrar búsqueda"
						hitSlop={spacing.sm}
					>
						<CloseIcon size={16} color={colors.textMuted} />
					</Pressable>
				) : null}
			</View>

			{hasResults ? (
				<View style={styles.results}>
					{items.map((song) => (
						<Pressable
							key={song.id}
							onPress={() => onPick(song)}
							style={({ pressed }) => [
								styles.resultRow,
								pressed && styles.pressed,
							]}
							accessibilityRole="button"
							accessibilityLabel={`Recomendar ${song.title}`}
						>
							{song.coverUrl ? (
								<Image
									source={{ uri: song.coverUrl }}
									style={styles.resultCover}
									resizeMode="cover"
								/>
							) : (
								<View
									style={[
										styles.resultCover,
										styles.coverFallback,
									]}
								/>
							)}

							<View style={styles.resultText}>
								<Text style={styles.resultTitle} numberOfLines={1}>
									{song.title}
								</Text>
								<Text style={styles.resultArtist} numberOfLines={1}>
									{song.artist}
								</Text>
							</View>
						</Pressable>
					))}
				</View>
			) : (
				<Text style={styles.empty}>
					{loading
						? "Buscando…"
						: error
							? "No hay canciones por ahora."
							: hasQuery
								? `Sin resultados para “${query}”.`
								: "Escribí para buscar una canción."}
				</Text>
			)}
		</View>
	);
}
