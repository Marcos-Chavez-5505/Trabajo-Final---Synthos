import { useEffect, useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import {
	MAX_RECOMMENDATION_TEXT,
	RECOMMENDATION_TEXT_PLACEHOLDER,
	useRecommendationContext,
	useSongSearch,
} from "@synthos/shared";
import MenuSheet from "../../ui/MenuSheet";
import Button from "../../ui/Button";
import { BottomSheetTextInput } from "../../ui/BottomSheet/BottomSheet";
import SongSearchStep from "./SongSearchStep";
import { colors } from "../../../theme";
import { showActionError } from "../../../lib/toastMessages";
import { RECOMMEND_SONG_STYLES as styles } from "./RecommendSongSheet.styles";

/**
 * Sheet de recomendación en dos pasos: elegir canción y escribir el mensaje.
 *
 * El contenido vive en un portal de BottomSheetModal, así que el hook de
 * recomendaciones se lee en este componente (dentro del provider) y se pasa al
 * formulario por props. `session` remonta el formulario en cada apertura.
 *
 * @param {object} props
 * @param {boolean} props.open
 * @param {() => void} props.onClose
 * @param {(recommendation: object) => void} [props.onSent]
 * @param {number} [props.session]
 */
export default function RecommendSongSheet({
	open,
	onClose,
	onSent,
	session = 0,
}) {
	const { send, submitting, sendError, reset } = useRecommendationContext();

	return (
		<MenuSheet
			open={open}
			onClose={onClose}
			title="Recomendar canción"
			scrollable
			snapPoints={["90%"]}
		>
			<RecommendSongForm
				key={session}
				onClose={onClose}
				onSent={onSent}
				send={send}
				submitting={submitting}
				sendError={sendError}
				reset={reset}
			/>
		</MenuSheet>
	);
}

function RecommendSongForm({
	onClose,
	onSent,
	send,
	submitting,
	sendError,
	reset,
}) {
	const [query, setQuery] = useState("");
	const [selectedSong, setSelectedSong] = useState(null);
	const [text, setText] = useState("");

	const {
		items,
		loading: loadingSongs,
		error: searchError,
	} = useSongSearch(query);

	useEffect(() => {
		if (searchError) showActionError(searchError, "song:search");
	}, [searchError]);

	useEffect(() => {
		if (sendError) showActionError(sendError, "recommendation:send");
	}, [sendError]);

	const canSubmit =
		Boolean(selectedSong) && text.trim().length > 0 && !submitting;

	function handleClear() {
		setSelectedSong(null);
		setText("");
		setQuery("");
		reset();
	}

	async function handleSubmit() {
		if (!canSubmit) return;

		const result = await send({
			songId: selectedSong.id,
			text: text.trim(),
		});

		if (result.ok) {
			onSent?.(result.data);
			onClose?.();
		}
	}

	return (
		<View style={styles.content}>
			{!selectedSong ? (
				<SongSearchStep
					query={query}
					onQueryChange={setQuery}
					items={items}
					loading={loadingSongs}
					error={searchError}
					onPick={setSelectedSong}
				/>
			) : (
				<>
					<View style={styles.selectedCard}>
						{selectedSong.coverUrl ? (
							<Image
								source={{ uri: selectedSong.coverUrl }}
								style={styles.selectedCover}
								resizeMode="cover"
							/>
						) : (
							<View
								style={[
									styles.selectedCover,
									styles.coverFallback,
								]}
							/>
						)}

						<View style={styles.selectedText}>
							<Text style={styles.selectedTitle} numberOfLines={1}>
								{selectedSong.title}
							</Text>
							<Text style={styles.selectedArtist} numberOfLines={1}>
								{selectedSong.artist}
							</Text>
						</View>

						<Pressable
							onPress={() => setSelectedSong(null)}
							disabled={submitting}
							style={({ pressed }) => [
								styles.changeButton,
								pressed && styles.pressed,
								submitting && styles.disabled,
							]}
							accessibilityRole="button"
							accessibilityLabel="Cambiar canción"
						>
							<Text style={styles.changeText}>Cambiar</Text>
						</Pressable>
					</View>

					<Text style={styles.label}>Tu mensaje</Text>
					<BottomSheetTextInput
						style={styles.messageInput}
						value={text}
						onChangeText={setText}
						placeholder={RECOMMENDATION_TEXT_PLACEHOLDER}
						placeholderTextColor={colors.placeholder}
						accessibilityLabel="Tu mensaje"
						maxLength={MAX_RECOMMENDATION_TEXT}
						multiline
					/>
					<Text style={styles.counter} accessibilityLiveRegion="polite">
						{text.length}
						<Text style={styles.counterAccent}> / </Text>
						{MAX_RECOMMENDATION_TEXT}
					</Text>

					<View style={styles.footer}>
						<Button
							variant="secondary"
							onPress={handleClear}
							disabled={submitting}
						>
							Limpiar
						</Button>
						<Button
							variant="primary"
							onPress={handleSubmit}
							disabled={!canSubmit}
							loading={submitting}
						>
							Enviar recomendación
						</Button>
					</View>
				</>
			)}
		</View>
	);
}
