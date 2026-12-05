import { useEffect } from "react";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useAlbumDetail, usePlayer } from "@synthos/shared";
import {
	ActivityIndicator,
	FlatList,
	Image,
	Pressable,
	StyleSheet,
	Text,
	View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ALBUM_DETAIL_STYLES as styles } from "./AlbumDetail.styles";
import { colors, withAlpha } from "../../../theme";
import {
	ArrowLeftIcon,
	MusicNoteIcon,
	PlayIcon,
} from "../../../components/icons";
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
} from "../../../components/ui/Avatar/Avatar";
import { EmptyState } from "../../../components/ui/EmptyState/EmptyState";
import MiniMediaCard from "../../../components/cards/MiniMediaCard/MiniMediaCard";
import ScalePressable from "../../../components/ui/ScalePressable/ScalePressable";
import QueueActionButton from "../../../components/ui/QueueActionButton/QueueActionButton";
import PlaylistCover from "../../../components/playlists/PlaylistCover/PlaylistCover";
import { showActionError } from "../../../lib/toastMessages";

const TYPE_LABELS = { single: "Sencillo", ep: "EP", album: "Álbum" };
const COVER_SIZE = 200;

export default function AlbumDetailPage() {
	const route = useRoute();
	const navigation = useNavigation();
	const insets = useSafeAreaInsets();
	const { playSongs, addToQueue, roomMode } = usePlayer();
	const { id } = route.params ?? {};
	const { album, songs, error, loading, resolving, retry } = useAlbumDetail(id);

	useEffect(() => {
		if (error) showActionError(error, "album:load", { retry });
	}, [error, retry]);

	if (loading) {
		return (
			<View style={[styles.container, { paddingTop: insets.top }]}>
				<View style={styles.loadingContainer}>
					<ActivityIndicator color={colors.textMuted} />
					<Text style={styles.loadingText}>Cargando álbum…</Text>
				</View>
			</View>
		);
	}

	if (error) {
		return (
			<View style={[styles.container, { paddingTop: insets.top }]}>
				<View style={styles.content}>
					<View style={styles.errorPill}>
						<Text style={styles.errorText}>No hay un álbum para mostrar.</Text>
					</View>
					<Pressable
						onPress={retry}
						style={({ pressed }) => [
							styles.backButton,
							pressed && styles.pressed,
						]}
						accessibilityRole="button"
					>
						<Text style={styles.backButtonText}>Reintentar</Text>
					</Pressable>
				</View>
			</View>
		);
	}

	if (!album) {
		return (
			<View style={[styles.container, { paddingTop: insets.top }]}>
				<View style={styles.content}>
					<Text style={styles.emptyTitle}>No encontramos ese álbum</Text>
					<Pressable
						onPress={() => navigation.goBack()}
						style={({ pressed }) => [
							styles.backButton,
							pressed && styles.pressed,
						]}
						accessibilityRole="button"
					>
						<Text style={styles.backButtonText}>Volver</Text>
					</Pressable>
				</View>
			</View>
		);
	}

	const songsLabel = `${songs.length} ${
		songs.length === 1 ? "canción" : "canciones"
	}`;

	const handlePlay = () => {
		if (songs.length === 0) return;
		playSongs(songs, 0, {
			type: "album",
			id: album.id,
			label: album.name,
		});
	};

	const kicker = `${TYPE_LABELS[album.type] ?? "Álbum"}${
		album.releaseYear ? ` · ${album.releaseYear}` : ""
	}`;
	const artistName = album.artistName ?? "Artista desconocido";
	const openArtist = album.artistId
		? () => navigation.navigate("ArtistDetail", { id: album.artistId })
		: undefined;

	const header = (
		<View>
			{album.coverUrl ? (
				<View pointerEvents="none" style={styles.headerGlow}>
					<Image
						source={{ uri: album.coverUrl }}
						style={StyleSheet.absoluteFill}
						blurRadius={50}
						opacity={0.24}
						resizeMode="cover"
					/>
					<LinearGradient
						colors={[withAlpha(colors.background, 0), colors.background]}
						start={{ x: 0.5, y: 0 }}
						end={{ x: 0.5, y: 1 }}
						style={StyleSheet.absoluteFill}
					/>
				</View>
			) : null}

			<View style={styles.topBar}>
				<Pressable
					onPress={() => navigation.goBack()}
					style={({ pressed }) => [
						styles.iconButton,
						pressed && styles.pressed,
					]}
					accessibilityRole="button"
					accessibilityLabel="Volver"
				>
					<ArrowLeftIcon size={22} color={colors.textPrimary} />
				</Pressable>
			</View>

			<View style={styles.coverWrapper}>
				{album.coverUrl ? (
					<PlaylistCover
						uri={album.coverUrl}
						size={COVER_SIZE}
						label={`Carátula de ${album.name}`}
					/>
				) : (
					<View style={styles.coverFallback}>
						<MusicNoteIcon size={64} color={colors.textMuted} />
					</View>
				)}
			</View>

			<Text style={styles.kicker}>{kicker}</Text>
			<Text style={styles.name} numberOfLines={3}>
				{album.name}
			</Text>

			<Pressable
				onPress={openArtist}
				disabled={!openArtist}
				style={({ pressed }) => [
					styles.artistRow,
					pressed && openArtist && styles.pressed,
				]}
				accessibilityRole={openArtist ? "button" : "text"}
				accessibilityLabel={openArtist ? `Ver artista ${artistName}` : artistName}
			>
				<Avatar size={32}>
					<AvatarImage uri={album.artistPictureUrl} name={artistName} />
					<AvatarFallback name={artistName} />
				</Avatar>
				<Text
					style={[styles.artistName, openArtist && styles.artistNameLink]}
					numberOfLines={1}
				>
					{artistName}
				</Text>
			</Pressable>

			<View style={styles.actionsRow}>
				<Text style={styles.meta}>{songsLabel}</Text>

				<View style={styles.actionButtons}>
					<QueueActionButton
						onAdd={() => addToQueue(songs)}
						label={`Añadir ${album.name} a la cola`}
						disabled={songs.length === 0 || roomMode}
						size={22}
						buttonSize={48}
						style={styles.queueButton}
					/>
					<ScalePressable
						onPress={handlePlay}
						disabled={songs.length === 0}
						style={[styles.playButton, songs.length === 0 && styles.disabled]}
						accessibilityRole="button"
						accessibilityLabel={`Reproducir ${album.name}`}
					>
						<PlayIcon size={26} color={colors.lighter} />
					</ScalePressable>
				</View>
			</View>
		</View>
	);

	if (resolving) {
		return (
			<View style={[styles.container, { paddingTop: insets.top }]}>
				<View style={styles.content}>
					{header}
					<View style={styles.loadingContainer}>
						<ActivityIndicator color={colors.textMuted} />
						<Text style={styles.loadingText}>Buscando canciones…</Text>
					</View>
				</View>
			</View>
		);
	}

	if (songs.length === 0) {
		return (
			<View style={[styles.container, { paddingTop: insets.top }]}>
				<View style={styles.content}>
					{header}
					<EmptyState
						icon={<MusicNoteIcon size={40} color={colors.textMuted} />}
						title="Este álbum todavía no tiene canciones"
						message="Cuando se carguen las pistas, aparecen acá."
					/>
				</View>
			</View>
		);
	}

	return (
		<View style={[styles.container, { paddingTop: insets.top }]}>
			<FlatList
				data={songs}
				keyExtractor={(item) => String(item.id)}
				ListHeaderComponent={header}
				numColumns={2}
				columnWrapperStyle={styles.songsRow}
				contentContainerStyle={[
					styles.content,
					{ paddingBottom: insets.bottom + 32 },
				]}
				showsVerticalScrollIndicator={false}
				renderItem={({ item, index }) => (
					<MiniMediaCard
						title={item.title}
						artist={item.artist ?? album.artistName ?? "Artista desconocido"}
						label={item.genre}
						coverUrl={item.coverUrl}
						onPlay={() =>
							playSongs(songs, index, {
								type: "album",
								id: album.id,
								label: album.name,
							})
						}
						onAddToQueue={() => addToQueue(item)}
					/>
				)}
			/>
		</View>
	);
}
