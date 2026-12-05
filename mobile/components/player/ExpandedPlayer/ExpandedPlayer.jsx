import { useState } from "react";
import { Image, Modal, Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { describeQueueSource, usePlayer, useSongLyrics } from "@synthos/shared";
import { colors, spacing } from "../../../theme";
import { queueSourceTarget } from "../../../lib/queueSourceTarget";
import { ChevronDownIcon, LibraryIcon, MicVocalIcon } from "../../icons";
import { BottomSheetModalProvider } from "../../ui/BottomSheet";
import ActionControls from "../ActionControls/ActionControls";
import AddToPlaylistPanel from "../AddToPlaylistPanel/AddToPlaylistPanel";
import FavoriteButton from "../FavoriteButton/FavoriteButton";
import LyricsPanel from "../LyricsPanel/LyricsPanel";
import TransportControls from "../TransportControls/TransportControls";
import TimeRow from "../TimeRow/TimeRow";
import UpNext from "../UpNext/UpNext";
import WavyProgressBar from "../WavyProgressBar/WavyProgressBar";
import { EXPANDED_PLAYER_STYLES as styles } from "./ExpandedPlayer.styles";

const MAX_CONTENT_WIDTH = 600; // web: min(600px, 100% - 32px)

// Equivalente a CSS clamp(min, pct * alto de pantalla, max), como en la web.
const clampByHeight = (height, min, pct, max) => Math.min(Math.max(height * pct, min), max);

/**
 * Reproductor expandido (mobile). Overlay montado una sola vez: lee el estado
 * global del PlayerContext, así sobrevive a la navegación. Compone las mismas
 * piezas que la web (progreso, transporte, acciones, "A continuación").
 *
 * `isExpanded` lo abre el mini reproductor y lo cierra el botón de minimizar o
 * el gesto de volver.
 *
 * Recibe el ref de `NavigationContainer` porque ahora se monta en el nivel
 * raíz, fuera de un navigator: `useNavigation()` no tendría contexto.
 *
 * @param {object} props
 * @param {React.RefObject} props.navigationRef
 */
export default function ExpandedPlayer({ navigationRef }) {
	const { song, isExpanded, isPlaying, roomMode, seek, collapse, queueSource } = usePlayer();
	const { lyrics } = useSongLyrics(song?.id, { enabled: isExpanded });
	const [showLyrics, setShowLyrics] = useState(false);
	const lyricsVisible = showLyrics && Boolean(lyrics);

	const playingFrom = describeQueueSource(queueSource);
	const playingFromTarget = playingFrom ? queueSourceTarget(queueSource) : null;

	// El Modal no se desmonta al navegar: se cierra primero para no tapar la
	// pantalla de destino.
	const openPlayingFrom = () => {
		if (!playingFromTarget) return;

		collapse();
		navigationRef?.current?.navigate(
			playingFromTarget.name,
			playingFromTarget.params,
		);
	};

	const insets = useSafeAreaInsets();
	const { width, height } = useWindowDimensions();

	const contentWidth = Math.min(MAX_CONTENT_WIDTH, width - spacing.lg * 2);

	return (
		<Modal
			visible={isExpanded}
			animationType="slide"
			statusBarTranslucent
			onRequestClose={collapse}
		>
			<GestureHandlerRootView style={styles.screen}>
				<BottomSheetModalProvider>
					<View style={styles.screen}>
						<View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
							<Pressable
								onPress={collapse}
								style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
								accessibilityRole="button"
								accessibilityLabel="Minimizar reproductor"
								hitSlop={8}
							>
								<ChevronDownIcon size={20} color={colors.lighter} />
							</Pressable>
							<Pressable
								onPress={() => setShowLyrics(!lyricsVisible)}
								disabled={!lyrics}
								style={({ pressed }) => [
									styles.closeButton,
									lyricsVisible && styles.lyricsButtonActive,
									!lyrics && styles.disabled,
									pressed && styles.pressed,
								]}
								accessibilityRole="button"
								accessibilityLabel={lyrics ? "Letra" : "Letra no disponible"}
								accessibilityState={{ selected: lyricsVisible, disabled: !lyrics }}
								hitSlop={8}
							>
								<MicVocalIcon size={20} color={colors.lighter} />
							</Pressable>
						</View>

						{lyricsVisible ? (
							<LyricsPanel
								lyrics={lyrics}
								onSeekLine={roomMode ? null : seek}
								width={contentWidth}
								bottomInset={insets.bottom}
							/>
						) : (
							<ScrollView
								contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + spacing.xl }]}
								showsVerticalScrollIndicator={false}
							>
								<View style={[styles.content, { width: contentWidth }]}>
									<View style={styles.cover}>
										{song?.coverUrl ? (
											<Image
												source={{ uri: song.coverUrl }}
												style={styles.coverImage}
												resizeMode="cover"
												accessibilityLabel={`Carátula de ${song.title}`}
											/>
										) : (
											<LibraryIcon size={64} color={colors.lighter} />
										)}
									</View>
	
									<View style={styles.infos}>
										<Text style={styles.title} numberOfLines={1}>
											{song?.title ?? "Nada reproduciendo"}
										</Text>
										<Text style={styles.artist} numberOfLines={1}>
											{song?.artist ?? "—"}
										</Text>
									</View>
	
									{playingFrom ? (
										<Text style={styles.playingFrom} numberOfLines={1}>
											Reproduciendo desde:{" "}
											{playingFrom.prefix ? `${playingFrom.prefix} · ` : ""}
											{playingFromTarget ? (
												<Text
													style={[styles.playingFromName, styles.playingFromLink]}
													onPress={openPlayingFrom}
													accessibilityRole="link"
													accessibilityLabel={`Ir a ${playingFrom.name}`}
												>
													{playingFrom.name}
												</Text>
											) : (
												<Text style={styles.playingFromName}>{playingFrom.name}</Text>
											)}
										</Text>
									) : null}
	
									<View
										style={{
											paddingTop: playingFrom ? spacing.sm : clampByHeight(height, 12, 0.03, 28),
										}}
									>
										<View style={styles.progress}>
											<WavyProgressBar
												onSeek={seek}
												isPlaying={isPlaying}
												disabled={roomMode}
											/>
										</View>
	
										<TimeRow />
									</View>
	
									<View style={{ marginTop: clampByHeight(height, 12, 0.04, 40) }}>
										<TransportControls />
									</View>
	
									<View style={{ marginVertical: clampByHeight(height, 12, 0.04, 32) }}>
										<ActionControls
											songId={song?.id}
											favoriteSlot={<FavoriteButton songId={song?.id} />}
											addToPlaylistSlot={<AddToPlaylistPanel songId={song?.id} />}
										/>
									</View>
	
									<UpNext />
								</View>
							</ScrollView>
						)}
					</View>
				</BottomSheetModalProvider>
			</GestureHandlerRootView>
		</Modal>
	);
}