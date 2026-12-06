import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useSearchPeople } from "@synthos/shared";
import { colors, radius, spacing } from "../../theme";
import Pagination from "../../components/ui/Pagination/Pagination";
import { EmptyState } from "../../components/ui/EmptyState/EmptyState";
import { UserGroupIcon } from "../../components/icons";
import SearchPersonRow from "./SearchPersonRow";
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
	const { isLoading, error, results } = useSearchPeople(query || "", page, PEOPLE_PAGE_SIZE);

	useEffect(() => {
		if (error) showActionError(error, "search:people", { retry });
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
					icon={<UserGroupIcon size={40} color={colors.textMuted} />}
					title="Encontrá personas"
					message="Buscá por nombre de usuario para ver su perfil y seguirlas."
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
					{results.items?.length ? (
						results.items.map((person) => (
							<SearchPersonRow
								key={`${results.page}-${person.id}`}
								person={person}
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
