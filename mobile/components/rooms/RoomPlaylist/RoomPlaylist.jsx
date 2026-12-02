import { Image, Pressable, Text, View } from "react-native";
import { HeadphonesIcon, PlayIcon } from "../../icons";
import { colors } from "../../../theme";
import { ROOM_PLAYLIST_STYLES as styles } from "./RoomPlaylist.styles";

/**
 * Canciones de la playlist fuente de la sala, en orden. La que suena se
 * resalta con el color Volume. Solo la anfitriona puede elegir una canción.
 */
export default function RoomPlaylist({
	room,
	currentSongId,
	isHost,
	onPlaySong,
	disabled,
}) {
	const songs = room.songs ?? [];

	if (songs.length === 0) return null;

	return (
		<View style={styles.container}>
			<Text style={styles.title}>Siguientes canciones</Text>

			<View style={styles.list}>
				{songs.map((song, index) => {
					const isCurrent = String(song.id) === String(currentSongId);
					const canPick = isHost && !disabled && !isCurrent;

					return (
						<Pressable
							key={song.id}
							onPress={() => onPlaySong(song.id)}
							disabled={!canPick}
							style={({ pressed }) => [
								styles.row,
								isCurrent && styles.rowCurrent,
								pressed && canPick && styles.rowPressed,
							]}
							accessibilityRole="button"
							accessibilityLabel={
								isCurrent
									? `${song.title ?? "Canción"}, sonando`
									: `Reproducir ${song.title ?? "canción"}`
							}
							accessibilityState={{ disabled: !canPick }}
						>
							<View style={styles.index}>
								{isCurrent ? (
									<PlayIcon size={12} color={colors.fucsia} />
								) : (
									<Text style={styles.indexText}>{index + 1}</Text>
								)}
							</View>

							<SongCover song={song} />

							<View style={styles.textBlock}>
								<Text style={styles.songTitle} numberOfLines={1}>
									{song.title ?? "Sin título"}
								</Text>
								<Text style={styles.songArtist} numberOfLines={1}>
									{song.artist ?? "—"}
								</Text>
							</View>
						</Pressable>
					);
				})}
			</View>
		</View>
	);
}

function SongCover({ song }) {
	if (song.coverUrl) {
		return (
			<Image
				source={{ uri: song.coverUrl }}
				style={styles.cover}
				resizeMode="cover"
			/>
		);
	}

	return (
		<View style={[styles.cover, styles.coverFallback]}>
			<HeadphonesIcon size={20} color={colors.light} />
		</View>
	);
}
