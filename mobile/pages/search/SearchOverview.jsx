import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import {
	usePlayer,
	useArtists,
	useSearchSongs,
	useSearchAlbums,
	useSearchPeople,
} from "@synthos/shared";
import { colors, radius, spacing } from "../../theme";
import MiniMediaCard from "../../components/cards/MiniMediaCard/MiniMediaCard";
import ArtistCard from "../../components/cards/ArtistCard/ArtistCard";
import AlbumCard from "../../components/cards/AlbumCard/AlbumCard";
import HorizontalSection from "../../components/layout/HorizontalSection/HorizontalSection";
import { EmptyState } from "../../components/ui/EmptyState/EmptyState";
import { ChevronRightIcon, SearchIcon } from "../../components/icons";
import { showActionError } from "../../lib/toastMessages";
import SearchPersonRow from "./SearchPersonRow";
import useSearchAnnouncement from "./useSearchAnnouncement";
import { SEARCH_PREVIEW_COUNT, SEARCH_TABS } from "./constants";

function SeeAllButton({ label, onPress }) {
	return (
		<Pressable
			onPress={onPress}
			accessibilityRole="button"
			accessibilityLabel={label}
			hitSlop={8}
			style={({ pressed }) => ({
				width: 48,
				height: 48,
				marginHorizontal: spacing.lg,
				borderRadius: radius.full,
				alignItems: "center",
				justifyContent: "center",
				backgroundColor: colors.fucsia,
				opacity: pressed ? 0.8 : 1,
			})}
		>
			<ChevronRightIcon size={22} color={colors.textPrimary} />
		</Pressable>
	);
}

export default function SearchOverview(props) {
	const [retryKey, setRetryKey] = useState(0);
	const retry = useCallback(() => setRetryKey((value) => value + 1), []);

	return <SearchOverviewContent key={retryKey} {...props} retry={retry} />;
}

function SearchOverviewContent({ query, onSelectTab, retry }) {
	const navigation = useNavigation();
	const { playSongs, addToQueue, roomMode } = usePlayer();
	const term = query || "";

	const songs = useSearchSongs(term, 1, "title");
	const artists = useArtists(term, 1);
	const albums = useSearchAlbums(term, 1);
	const people = useSearchPeople(term, 1, SEARCH_PREVIEW_COUNT);

	useEffect(() => {
		if (songs.error) showActionError(songs.error, "search:songs", { retry });
	}, [songs.error, retry]);

	useEffect(() => {
		if (artists.error) showActionError(artists.error, "artists:load", { retry });
	}, [artists.error, retry]);

	useEffect(() => {
		if (albums.error) showActionError(albums.error, "search:albums", { retry });
	}, [albums.error, retry]);

	useEffect(() => {
		if (people.error) showActionError(people.error, "search:people", { retry });
	}, [people.error, retry]);

	const previewSongs = songs.results.items.slice(0, SEARCH_PREVIEW_COUNT);
	const previewArtists = artists.results.items.slice(0, SEARCH_PREVIEW_COUNT);
	const previewAlbums = albums.results.items.slice(0, SEARCH_PREVIEW_COUNT);
	const previewPeople = people.results.items.slice(0, SEARCH_PREVIEW_COUNT);

	const isLoading =
		songs.isLoading || !artists.isCurrent || albums.isLoading || people.isLoading;
	const hasError = Boolean(songs.error || artists.error || albums.error || people.error);
	const total =
		previewSongs.length + previewArtists.length + previewAlbums.length + previewPeople.length;

	useSearchAnnouncement({ query, isLoading, error: hasError && total === 0, total });

	if (!query) {
		return (
			<EmptyState
				style={{ marginTop: spacing.xxl * 2 }}
				icon={<SearchIcon size={40} color={colors.textMuted} />}
				title="Buscá en Synthos"
				message="Canciones, artistas, álbumes y personas en un solo lugar."
			/>
		);
	}

	return (
		<View style={{ flex: 1 }}>
			<Text style={{ color: colors.textPrimary, opacity: 0.7, marginBottom: 16 }}>
				{`Resultados para "${query}"`}
			</Text>

			{isLoading ? (
				<ActivityIndicator color={colors.textPrimary} style={{ marginTop: 24 }} />
			) : total === 0 ? (
				<Text style={{ color: colors.textMuted }}>
					{hasError ? "No pudimos completar la búsqueda" : "Sin resultados"}
				</Text>
			) : (
				<ScrollView
					showsVerticalScrollIndicator={false}
					contentContainerStyle={{ paddingBottom: 120 }}
				>
					<View style={{ marginTop: -spacing.xl }}>
						{previewSongs.length > 0 ? (
							<HorizontalSection
								title="Canciones"
								trailing={
									<SeeAllButton
										label="Ver todas las canciones"
										onPress={() => onSelectTab(SEARCH_TABS.SONGS)}
									/>
								}
							>
								{previewSongs.map((song, index) => (
									<MiniMediaCard
										key={song.id}
										title={song.title}
										artist={song.artist}
										label={song.genre}
										coverUrl={song.coverUrl}
										onPlay={() =>
											playSongs(previewSongs, index, { type: "search", label: query })
										}
										onAddToQueue={roomMode ? undefined : () => addToQueue(song)}
									/>
								))}
							</HorizontalSection>
						) : null}

						{previewArtists.length > 0 ? (
							<HorizontalSection
								title="Artistas"
								trailing={
									<SeeAllButton
										label="Ver todos los artistas"
										onPress={() => onSelectTab(SEARCH_TABS.ARTISTS)}
									/>
								}
							>
								{previewArtists.map((artist) => (
									<ArtistCard key={artist.id} artist={artist} />
								))}
							</HorizontalSection>
						) : null}

						{previewAlbums.length > 0 ? (
							<HorizontalSection
								title="Álbumes"
								trailing={
									<SeeAllButton
										label="Ver todos los álbumes"
										onPress={() => onSelectTab(SEARCH_TABS.ALBUMS)}
									/>
								}
							>
								{previewAlbums.map((album) => (
									<AlbumCard key={album.id} album={album} />
								))}
							</HorizontalSection>
						) : null}

						{previewPeople.length > 0 ? (
							<HorizontalSection
								title="Personas"
								trailing={
									<SeeAllButton
										label="Ver todas las personas"
										onPress={() => onSelectTab(SEARCH_TABS.PEOPLE)}
									/>
								}
							>
								{previewPeople.map((person) => (
									<View key={person.id} style={{ width: 300 }}>
										<SearchPersonRow
											person={person}
											onPress={() =>
												navigation.navigate("ProfilePublic", { userId: person.id })
											}
										/>
									</View>
								))}
							</HorizontalSection>
						) : null}
					</View>
				</ScrollView>
			)}
		</View>
	);
}
