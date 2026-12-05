import { Pressable, ScrollView, Text } from "react-native";
import { SONG_SEARCH_FILTERS, SONG_SEARCH_FILTER_LABELS } from "@synthos/shared";
import { colors, fontSize, fontWeight, radius, spacing } from "../../theme";
import { SEARCH_TABS } from "./constants";

// Una sola fila: los cuatro parámetros de canciones más las dos búsquedas que
// ya existían (Álbumes y Personas). Sin chips duplicados ni segunda línea.
const SONG_CHIPS = SONG_SEARCH_FILTERS.map((key) => ({
	key,
	label: SONG_SEARCH_FILTER_LABELS[key],
	tab: SEARCH_TABS.SONGS,
}));

const RESOURCE_CHIPS = [
	{ key: SEARCH_TABS.ALBUMS, label: "Álbumes", tab: SEARCH_TABS.ALBUMS },
	{ key: SEARCH_TABS.PEOPLE, label: "Personas", tab: SEARCH_TABS.PEOPLE },
];

const CHIPS = [...SONG_CHIPS, ...RESOURCE_CHIPS];

export default function SearchTabs({ tab, filter, onSelect }) {
	return (
		<ScrollView
			horizontal
			showsHorizontalScrollIndicator={false}
			style={{ flexGrow: 0, marginTop: spacing.md }}
			contentContainerStyle={{ flexDirection: "row", gap: 8, marginBottom: 16 }}
			accessibilityRole="tablist"
			accessibilityLabel="Parámetros de búsqueda"
		>
			{CHIPS.map((chip) => {
				const isActive =
					chip.tab === SEARCH_TABS.SONGS
						? tab === SEARCH_TABS.SONGS && chip.key === filter
						: tab === chip.tab;

				return (
					<Pressable
						key={chip.key}
						onPress={() => onSelect?.(chip)}
						accessibilityRole="tab"
						accessibilityState={{ selected: isActive }}
						hitSlop={{ top: 9, bottom: 9 }}
						style={{
							borderRadius: radius.full,
							paddingHorizontal: spacing.md,
							paddingVertical: 6,
							backgroundColor: isActive ? colors.primary : colors.surfaceLight,
						}}
					>
						<Text
							style={{
								color: colors.textPrimary,
								fontSize: fontSize.sm,
								fontWeight: fontWeight.regular,
								opacity: isActive ? 1 : 0.7,
							}}
						>
							{chip.label}
						</Text>
					</Pressable>
				);
			})}
		</ScrollView>
	);
}
