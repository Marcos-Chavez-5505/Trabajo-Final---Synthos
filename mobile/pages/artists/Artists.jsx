import { useCallback, useEffect, useState } from "react";
import {
	ActivityIndicator,
	FlatList,
	Pressable,
	Text,
	TextInput,
	View,
} from "react-native";
import { useArtists } from "@synthos/shared";
import {
	SearchIcon,
	MicrophoneIcon,
	CloseIcon,
} from "../../components/icons/index";
import { ScreenHeader } from "../../components/ui/ScreenHeader/ScreenHeader";
import TopBar from "../../components/layout/TopBar/TopBar";
import { EmptyState } from "../../components/ui/EmptyState/EmptyState";
import Pagination from "../../components/ui/Pagination/Pagination";
import ArtistCard from "../../components/cards/ArtistCard/ArtistCard";
import { colors } from "../../theme";
import { showActionError } from "../../lib/toastMessages";
import { ARTISTS_PAGE_STYLES as styles } from "./ArtistsPage.styles";

export default function ArtistsPage() {
	const [retryVersion, setRetryVersion] = useState(0);
	const handleRetry = useCallback(() => setRetryVersion((prev) => prev + 1), []);

	return <ArtistsPageContent key={retryVersion} onRetry={handleRetry} />;
}

function ArtistsPageContent({ onRetry }) {
	const [query, setQuery] = useState("");
	const [text, setText] = useState("");
	const [page, setPage] = useState(1);

	const { isCurrent, error, results } = useArtists(query, page);

	useEffect(() => {
		if (error) showActionError(error, "artists:load", { retry: onRetry });
	}, [error, onRetry]);

	useEffect(() => {
		if (results.total > 0 && results.page !== page) {
			setPage(results.page);
		}
	}, [results.page, results.total, page]);

	const handleQueryChange = (value) => {
		setQuery(value);
		setPage(1);
	};

	const canSearch = text.trim() !== "";

	const submit = () => handleQueryChange(text.trim());

	const clear = () => {
		setText("");
		handleQueryChange("");
	};

	const goToPage = (next) => {
		if (next < 1 || next > results.totalPages) return;
		setPage(next);
	};

	const renderItem = useCallback(
		({ item }) => (
			<View style={styles.itemWrapper}>
				<ArtistCard artist={item} />
			</View>
		),
		[],
	);

	const keyExtractor = useCallback((item) => String(item.id), []);

	return (
		<View style={styles.container}>
			<TopBar style={styles.topBar} />

			<ScreenHeader
				title="Artistas"
				subtitle="El catálogo completo. Abrí un artista para ver sus álbumes."
			>
				<View style={styles.searchPill}>
					<Pressable
						onPress={submit}
						disabled={!canSearch}
						accessibilityRole="button"
						accessibilityLabel="Buscar"
						accessibilityState={{ disabled: !canSearch }}
						hitSlop={{ top: 4, bottom: 4 }}
						style={({ pressed }) => [
							styles.searchButton,
							canSearch && styles.searchButtonActive,
							pressed && styles.searchButtonPressed,
						]}
					>
						<SearchIcon size={22} color={colors.textPrimary} />
					</Pressable>
					<TextInput
						value={text}
						onChangeText={setText}
						onSubmitEditing={submit}
						placeholder="Buscar artistas"
						placeholderTextColor={styles.placeholderColor.color}
						style={styles.searchInput}
						autoCorrect={false}
						autoCapitalize="none"
						returnKeyType="search"
						accessibilityLabel="Buscar artistas"
					/>
					{text || query ? (
						<Pressable
							onPress={clear}
							hitSlop={13}
							accessibilityRole="button"
							accessibilityLabel="Borrar búsqueda"
						>
							<CloseIcon size={22} color={colors.textMuted} />
						</Pressable>
					) : null}
				</View>
			</ScreenHeader>

			<FlatList
				data={results.items}
				numColumns={2}
				renderItem={renderItem}
				keyExtractor={keyExtractor}
				columnWrapperStyle={styles.column}
				contentContainerStyle={styles.content}
				keyboardShouldPersistTaps="handled"
				keyboardDismissMode="on-drag"
				ListEmptyComponent={
					<ArtistsEmptyState
						error={error}
						isLoading={!isCurrent}
						query={query}
					/>
				}
				ListFooterComponent={
					results.totalPages > 1 ? (
						<Pagination
							page={results.page}
							totalPages={results.totalPages}
							onPageChange={goToPage}
						/>
					) : null
				}
			/>
		</View>
	);
}

function ArtistsEmptyState({ error, isLoading, query }) {
	if (error) {
		return (
			<EmptyState
				title="Todavía no hay artistas"
				message="Probá de nuevo en un momento."
			/>
		);
	}

	if (isLoading) {
		return (
			<View style={styles.emptyContainer}>
				<ActivityIndicator color={colors.textMuted} />
				<Text style={styles.emptyMessage}>Cargando artistas…</Text>
			</View>
		);
	}

	return (
		<EmptyState
			icon={<MicrophoneIcon size={40} color={colors.textMuted} />}
			title={query ? "Sin resultados" : "Todavía no hay artistas"}
			message={
				query
					? `No encontramos artistas para "${query}". Probá con otro término.`
					: "Cuando se cargue el catálogo, los artistas aparecen acá."
			}
		/>
	);
}
