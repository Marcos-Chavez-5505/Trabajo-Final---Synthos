import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, fontSize, spacing, radius } from "../../theme";
import TopBar from "../../components/layout/TopBar/TopBar";
import { CloseIcon, SearchIcon } from "../../components/icons";
import SearchTabs from "./SearchTabs";
import SearchSongs from "./SearchSongs";
import SearchAlbums from "./SearchAlbums";
import SearchPeople from "./SearchPeople";
import SearchOverview from "./SearchOverview";
import { SEARCH_TABS, SEARCH_TABS_LIST } from "./constants";

export default function SearchScreen() {
	const [text, setText] = useState("");
	const [query, setQuery] = useState("");
	const [tab, setTab] = useState(SEARCH_TABS.ALL);
	const songFilter = SEARCH_TABS_LIST.find((item) => item.key === tab)?.songFilter;

	const canSearch = text.trim() !== "";

	const submit = () => {
		setQuery(text.trim());
	};

	return (
		<SafeAreaView edges={["left", "right", "bottom"]} style={{ flex: 1, backgroundColor: colors.background }}>
			<View style={{ flex: 1, paddingHorizontal: spacing.lg, paddingTop: 60 }}>
				<TopBar />

				<View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, backgroundColor: colors.surfaceLight, borderRadius: radius.full, paddingHorizontal: spacing.lg, paddingVertical: spacing.xs }}>
					<Pressable
						onPress={submit}
						disabled={!canSearch}
						accessibilityRole="button"
						accessibilityLabel="Buscar"
						accessibilityState={{ disabled: !canSearch }}
						hitSlop={{ top: 4, bottom: 4 }}
						style={({ pressed }) => ({
							width: 52,
							height: 40,
							marginLeft: -spacing.md,
							borderRadius: radius.full,
							alignItems: "center",
							justifyContent: "center",
							backgroundColor: canSearch ? colors.fucsia : "transparent",
							opacity: pressed ? 0.8 : 1,
						})}
					>
						<SearchIcon size={22} color={colors.textPrimary} />
					</Pressable>
					<TextInput
						value={text}
						onChangeText={setText}
						onSubmitEditing={submit}
						returnKeyType="search"
						placeholder="Buscar canciones, álbumes o personas"
						placeholderTextColor={colors.placeholder}
						accessibilityLabel="Buscar canciones, álbumes o personas"
						style={{ flex: 1, color: colors.textPrimary, fontSize: fontSize.regular }}
					/>
					{text ? (
						<Pressable
							onPress={() => setText("")}
							hitSlop={13}
							accessibilityRole="button"
							accessibilityLabel="Borrar búsqueda"
						>
							<CloseIcon size={22} color={colors.textMuted} />
						</Pressable>
					) : null}
				</View>

				<SearchTabs tab={tab} onSelect={setTab} />

				{tab === SEARCH_TABS.ALL && <SearchOverview query={query} onSelectTab={setTab} />}
				{songFilter ? (
					<SearchSongs key={songFilter} query={query} filter={songFilter} />
				) : null}
				{tab === SEARCH_TABS.ALBUMS && <SearchAlbums key={query} query={query} />}
				{tab === SEARCH_TABS.PEOPLE && <SearchPeople key={query} query={query} />}
			</View>
		</SafeAreaView>
	);
}