import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useSearchPeople } from "@synthos/shared";
import { colors, radius, spacing } from "../../theme";
import Pagination from "../../components/ui/Pagination/Pagination";
import { EmptyState } from "../../components/ui/EmptyState/EmptyState";
import { UserGroupIcon } from "../../components/icons";
import SearchPersonRow from "./SearchPersonRow";
import PeopleSearchFilter from "./PeopleSearchFilter";
import { showActionError } from "../../lib/toastMessages";
import useSearchAnnouncement from "./useSearchAnnouncement";
import { PEOPLE_PAGE_SIZE } from "./constants";

export default function SearchPeople(props) {
	const [retryKey, setRetryKey] = useState(0);
	const retry = useCallback(() => setRetryKey((value) => value + 1), []);

	return <SearchPeopleContent key={retryKey} {...props} retry={retry} />;
}

function SearchPeopleContent({ query, retry }) {
	const navigation = useNavigation();
	const [page, setPage] = useState(1);
	const [filter, setFilter] = useState("username");
	const { isLoading, error, results } = useSearchPeople(query || "", page, PEOPLE_PAGE_SIZE, filter);

	const [settled, setSettled] = useState(null);
	if (!isLoading && !error && settled?.results !== results) {
		setSettled({ results, filter });
	}
	const showStale = isLoading && settled !== null;
	const shown = showStale ? settled.results : results;
	const shownFilter = showStale ? settled.filter : filter;

	useEffect(() => {
		if (error) showActionError(error, "search:people", { retry });
	}, [error, retry]);

	useSearchAnnouncement({ query, isLoading, error, total: results.total });

	const changeFilter = (next) => {
		setFilter(next);
		setPage(1);
	};

	const goToPage = (nextPage) => {
		if (nextPage < 1 || nextPage > shown.totalPages) return;
		setPage(nextPage);
	};

	return (
		<View style={{ flex: 1 }}>
			<PeopleSearchFilter value={filter} onChange={changeFilter} />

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
					icon={<UserGroupIcon size={40} color={colors.textMuted} />}
					title="Encontrá personas"
					message={
						filter === "genre"
							? "Buscá un género para ver quiénes lo escuchan más."
							: "Buscá por nombre de usuario para ver su perfil y seguirlas."
					}
				/>
			) : isLoading && !showStale ? (
				<ActivityIndicator
					color={colors.textPrimary}
					style={{ marginTop: 24 }}
				/>
			) : (
				<ScrollView
					showsVerticalScrollIndicator={false}
					style={{ opacity: showStale ? 0.6 : 1 }}
					contentContainerStyle={{ gap: 10, paddingBottom: 120 }}
				>
					{shown.items?.length ? (
						shown.items.map((person) => (
							<SearchPersonRow
								key={`${shown.page}-${person.id}`}
								person={person}
								showGenre={shownFilter === "genre"}
								onPress={() =>
									navigation.navigate("ProfilePublic", {
										userId: person.id,
									})
								}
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

					{shown.totalPages > 1 ? (
						<Pagination
							page={shown.page}
							totalPages={shown.totalPages}
							onPageChange={goToPage}
						/>
					) : null}
				</ScrollView>
			)}
		</View>
	);
}
