import { useCallback, useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import {
	addSongToPlaylist,
	removeSongFromPlaylist,
	useAuth,
	useSongPlaylists,
} from "@synthos/shared";
import { colors } from "../../../theme";
import { AddToPlaylistIcon, CheckIcon, PlaylistIcon } from "../../icons";
import MenuSheet from "../../ui/MenuSheet";
import { ADD_TO_PLAYLIST_STYLES as styles } from "./AddToPlaylistPanel.styles";
import { showActionError } from "../../../lib/toastMessages";

/**
 * "Agregar a playlist" del reproductor expandido (port de `AddToPlaylistPanel`
 * web, como bottom sheet). Usa `useSongPlaylists` para listar y marcar
 * pertenencia; cada fila alterna add/remove igual que los checkboxes web.
 *
 * "Mis Favoritos" se excluye: se marca con el corazón del reproductor.
 */
export default function AddToPlaylistPanel({ songId }) {
	const [retryKey, setRetryKey] = useState(0);
	const retry = useCallback(() => setRetryKey((value) => value + 1), []);

	return (
		<AddToPlaylistPanelContent key={retryKey} songId={songId} retry={retry} />
	);
}

function AddToPlaylistPanelContent({ songId, retry }) {
	const { user } = useAuth();
	const userId = user?.id ?? null;
	const { playlists: allPlaylists, loading, error, contains, inAnyPlaylist } =
		useSongPlaylists(songId);
	const [open, setOpen] = useState(false);
	const [pendingId, setPendingId] = useState(null);

	useEffect(() => {
		if (error) showActionError(error, "playlists:load", { retry });
	}, [error, retry]);

	if (!songId) return null;

	const playlists = allPlaylists.filter((playlist) => !playlist.isFavorites);
	const close = () => setOpen(false);

	async function handleToggle(playlist) {
		// El toggle no debe correr dos veces seguidas y anularse.
		if (pendingId || !userId) return;

		setPendingId(playlist.id);
		const removing = contains(playlist);

		try {
			if (removing) {
				await removeSongFromPlaylist(userId, playlist.id, songId);
			} else {
				await addSongToPlaylist(userId, playlist.id, songId);
			}
		} catch (cause) {
			showActionError(
				cause,
				removing ? "song:playlist:remove" : "song:playlist:add",
			);
		} finally {
			setPendingId(null);
		}
	}

	return (
		<>
			<Pressable
				onPress={() => setOpen(true)}
				style={({ pressed }) => [
					styles.trigger,
					(open || inAnyPlaylist) && styles.triggerActive,
					pressed && styles.pressed,
				]}
				accessibilityRole="button"
				accessibilityLabel="Agregar a playlist"
				accessibilityState={{ selected: open || inAnyPlaylist }}
			>
				<AddToPlaylistIcon size={20} color={colors.lighter} />
			</Pressable>

			<MenuSheet
				open={open}
				onClose={close}
				title="Agregar a playlist"
				scrollable
			>
				{loading ? (
					<Text style={styles.message}>Cargando…</Text>
				) : playlists.length === 0 ? (
					<Text style={styles.message}>Todavía no tenés playlists.</Text>
				) : (
					<View style={styles.list}>
						{playlists.map((playlist) => {
							const already = contains(playlist);
							const pending = pendingId === playlist.id;

							return (
								<Pressable
									key={playlist.id}
									onPress={() => handleToggle(playlist)}
									disabled={pending}
									style={({ pressed }) => [
										styles.row,
										already && styles.rowActive,
										pressed && styles.rowPressed,
										pending && styles.rowDisabled,
									]}
									accessibilityRole="checkbox"
									accessibilityLabel={playlist.name}
									accessibilityState={{ checked: already, disabled: pending }}
								>
									<PlaylistIcon size={18} color={colors.textPrimary} />

									<Text style={styles.name} numberOfLines={1}>
										{playlist.name}
									</Text>

									{already ? <CheckIcon size={18} color={colors.fucsia} /> : null}
								</Pressable>
							);
						})}
					</View>
				)}
			</MenuSheet>
		</>
	);
}
