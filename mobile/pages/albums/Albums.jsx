import { useCallback, useEffect, useState } from "react";
import {
	ActivityIndicator,
	FlatList,
	Pressable,
	Text,
	TextInput,
	View,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAlbums } from "@synthos/shared";
import {
	SearchIcon,
	MicrophoneIcon,
	CloseIcon,
} from "../../components/icons/index";
import { ScreenHeader } from "../../components/ui/ScreenHeader/ScreenHeader";
import TopBar from "../../components/layout/TopBar/TopBar";
import { EmptyState } from "../../components/ui/EmptyState/EmptyState";
import Pagination from "../../components/ui/Pagination/Pagination";
import AlbumCard from "../../components/cards/AlbumCard/AlbumCard";
import { colors } from "../../theme";
import { showActionError } from "../../lib/toastMessages";
import { ALBUMS_STYLES as styles } from "./Albums.styles";

export default function AlbumsPage() {
	const [retryVersion, setRetryVersion] = useState(0);
	const handleRetry = useCallback(() => setRetryVersion((prev) => prev + 1), []);

	return <AlbumsPageContent key={retryVersion} onRetry={handleRetry} />;
}

function AlbumsPageContent({ onRetry }) {
	const navigation = useNavigation();
	const [query, setQuery] = useState("");
	const [text, setText] = useState("");
	const [page, setPage] = useState(1);
	const insets = useSafeAreaInsets();

	const { isCurrent, error, results } = useAlbums(page);

	useEffect(() => {
		if (error) showActionError(error, "albums:load", { retry: onRetry });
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
				<AlbumCard
					album={item}
					onPress={() => navigation.navigate("AlbumDetail", { id: item.id })}
				/>
			</View>
		),
		[navigation],
	);

	const keyExtractor = useCallback((item) => String(item.id), []);

	return (
		<View
			style={[
				styles.container,
				{ paddingBottom: insets.bottom },
			]}
		>
			<TopBar style={styles.topBar} />

			<ScreenHeader
				title="Álbumes"
				subtitle="El catálogo completo. Abrí un álbum para ver sus canciones."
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
						placeholder="Buscar álbumes"
						placeholderTextColor={styles.placeholderColor.color}
						style={styles.searchInput}
						autoCorrect={false}
						autoCapitalize="none"
						returnKeyType="search"
						accessibilityLabel="Buscar álbumes"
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
					<AlbumsEmptyState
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

function AlbumsEmptyState({ error, isLoading, query }) {
	if (error) {
		return (
			<EmptyState
				title="Todavía no hay álbumes"
				message="Probá de nuevo en un momento."
			/>
		);
	}

	if (isLoading) {
		return (
			<View style={styles.emptyContainer}>
				<ActivityIndicator color={colors.textMuted} />
				<Text style={styles.emptyMessage}>Cargando álbumes</Text>
			</View>
		);
	}

	return (
		<EmptyState
			icon={<MicrophoneIcon size={40} color={colors.textMuted} />}
			title={query ? "Sin resultados" : "Todavía no hay álbumes"}
			message={
				query
					? `No encontramos álbumes para "${query}". Probá con otro término.`
					: "Cuando se cargue el catálogo, los álbumes aparecen acá."
			}
		/>
	);
}
