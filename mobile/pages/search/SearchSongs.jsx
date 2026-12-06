import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { usePlayer, useSearchSongs } from "@synthos/shared";
import { colors, radius, spacing } from "../../theme";
import SongRow from "../../components/cards/SongRow/SongRow";
import Pagination from "../../components/ui/Pagination/Pagination";
import { EmptyState } from "../../components/ui/EmptyState/EmptyState";
import { MusicNoteIcon } from "../../components/icons";
import { showActionError } from "../../lib/toastMessages";
import useSearchAnnouncement from "./useSearchAnnouncement";
import SearchArtistsRow from "./SearchArtistsRow";

export default function SearchSongs(props) {
	const [retryKey, setRetryKey] = useState(0);
	const retry = useCallback(() => setRetryKey((value) => value + 1), []);

	return <SearchSongsContent key={retryKey} {...props} retry={retry} />;
}

function SearchSongsContent({ query, filter, retry }) {
	const { playSongs, addToQueue, roomMode } = usePlayer();
	const [page, setPage] = useState(1);
	const { isLoading, error, results } = useSearchSongs(query || "", page, filter);

	useEffect(() => {
		if (error) showActionError(error, "search:songs", { retry });
	}, [error, retry]);

	useSearchAnnouncement({ query, isLoading, error, total: results.total });

	const goToPage = (nextPage) => {
		if (nextPage < 1 || nextPage > results.totalPages) return;
		setPage(nextPage);
	};

	return (
		<View style={{ flex: 1 }}>
			{query ? (
				<Text
					style={{ color: colors.textPrimary, opacity: 0.7, marginBottom: 16 }}
				>
					{`Resultados para "${query}"`}
				</Text>
			) : null}

			{!query ? (
				<EmptyState
					style={{ marginTop: spacing.xxl * 2 }}
					icon={<MusicNoteIcon size={40} color={colors.textMuted} />}
					title="Buscá tu próxima canción"
					message="Escribí un título, artista, género o álbum."
				/>
			) : isLoading ? (
				<ActivityIndicator
					color={colors.textPrimary}
					style={{ marginTop: 24 }}
				/>
			) : (
				<ScrollView
					showsVerticalScrollIndicator={false}
					contentContainerStyle={{ gap: 10, paddingBottom: 120 }}
				>
					{filter === "artist" ? <SearchArtistsRow query={query} /> : null}
					{results.items?.length ? (
						results.items.map((song, index) => (
							<SongRow
								key={song.id}
								song={song}
								onPress={() => playSongs(results.items, index, { type: "search", label: query })}
								onAddToQueue={addToQueue}
								addToQueueDisabled={roomMode}
							/>
						))
					) : error ? (
						<View style={{ alignItems: "flex-start", gap: 12 }}>
							<Text style={{ color: colors.textPrimary }}>
								No pudimos completar la búsqueda
							</Text>
							<Pressable
								onPress={retry}
								accessibilityRole="button"
								style={{ minHeight: 48, justifyContent: "center", paddingHorizontal: 16, borderRadius: radius.full, backgroundColor: colors.surfaceLight }}
							>
								<Text style={{ color: colors.textPrimary }}>Reintentar</Text>
							</Pressable>
						</View>
					) : (
						<Text style={{ color: colors.textMuted }}>
							Sin resultados
						</Text>
					)}

					{results.totalPages > 1 ? (
						<Pagination
							page={results.page}
							totalPages={results.totalPages}
							onPageChange={goToPage}
						/>
					) : null}
				</ScrollView>
			)}
		</View>
	);
}