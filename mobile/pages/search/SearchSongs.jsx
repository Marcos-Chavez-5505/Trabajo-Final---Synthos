import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { usePlayer, useSearchSongs } from "@synthos/shared";
import { colors } from "../../theme";
import SongRow from "../../components/cards/SongRow/SongRow";
import Pagination from "../../components/ui/Pagination/Pagination";
import { showActionError } from "../../lib/toastMessages";

export default function SearchSongs({ query, filter }) {
	const [retryKey, setRetryKey] = useState(0);
	const retry = useCallback(() => setRetryKey((value) => value + 1), []);

	// La key incluye query y filtro para reiniciar la página al cambiar cualquiera
	// de los dos y cancelar el request anterior; el `requestKey` del hook ya los
	// considera.
	return (
		<SearchSongsContent
			key={`${retryKey}-${filter}-${query ?? ""}`}
			query={query}
			filter={filter}
			retry={retry}
		/>
	);
}

function SearchSongsContent({ query, filter, retry }) {
	const { playSongs, addToQueue } = usePlayer();
	const [page, setPage] = useState(1);
	const { isLoading, error, results } = useSearchSongs(query || "", page, filter);

	useEffect(() => {
		if (error) showActionError(error, "search:songs", { retry });
	}, [error, retry]);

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
				<Text style={{ color: colors.textPrimary, opacity: 0.5 }}>
					Sin búsqueda
				</Text>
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
					{results.items?.length ? (
						results.items.map((song, index) => (
							<SongRow
								key={song.id}
								song={song}
								onPress={() =>
									playSongs(results.items, index, {
										type: "search",
										label: query,
									})
								}
								onAddToQueue={addToQueue}
							/>
						))
					) : (
						<Text style={{ color: colors.textPrimary, opacity: 0.5 }}>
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
