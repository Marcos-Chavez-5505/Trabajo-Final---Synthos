import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DEFAULT_SONG_SEARCH_FILTER } from "@synthos/shared";
import { colors, fontSize, fontWeight, spacing, radius } from "../../theme";
import TopBar from "../../components/layout/TopBar/TopBar";
import SearchTabs from "./SearchTabs";
import SearchSongs from "./SearchSongs";
import SearchAlbums from "./SearchAlbums";
import SearchPeople from "./SearchPeople";
import { SEARCH_TABS } from "./constants";

export default function SearchScreen() {
	const [text, setText] = useState("");
	const [query, setQuery] = useState("");
	const [tab, setTab] = useState(SEARCH_TABS.SONGS);
	const [songFilter, setSongFilter] = useState(DEFAULT_SONG_SEARCH_FILTER);

	const submit = () => {
		setQuery(text.trim());
	};

	// Los cuatro parámetros de canciones cambian el filtro; "Álbumes" y
	// "Personas" son las búsquedas que ya existían, no atajos nuevos.
	const selectChip = (chip) => {
		if (chip.tab !== SEARCH_TABS.SONGS) return setTab(chip.tab);
		setTab(SEARCH_TABS.SONGS);
		setSongFilter(chip.key);
	};

	return (
		<SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
			<View style={{ flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
				<TopBar />

				<Text style={{ color: colors.textPrimary, fontSize: fontSize.xl, fontWeight: fontWeight.bold, marginBottom: spacing.md }}>
					Buscar
				</Text>
				<View style={{ flexDirection: "row", alignItems: "center", backgroundColor: colors.surfaceLight, borderRadius: radius.full, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }}>
					<TextInput
						value={text}
						onChangeText={setText}
						onSubmitEditing={submit}
						returnKeyType="search"
						placeholder="Buscar canciones, álbumes o personas"
						placeholderTextColor="rgba(244,240,249,0.5)"
						style={{ flex: 1, color: colors.textPrimary, fontSize: fontSize.sm }}
					/>
					<Pressable onPress={submit} style={{ paddingLeft: spacing.sm }}>
						<Text style={{ color: colors.textPrimary }}>Buscar</Text>
					</Pressable>
				</View>

				<SearchTabs tab={tab} filter={songFilter} onSelect={selectChip} />

				{tab === SEARCH_TABS.SONGS && (
					<SearchSongs query={query} filter={songFilter} />
				)}
				{tab === SEARCH_TABS.ALBUMS && <SearchAlbums key={query} query={query} />}
				{tab === SEARCH_TABS.PEOPLE && <SearchPeople key={query} query={query} />}
			</View>
		</SafeAreaView>
	);
}