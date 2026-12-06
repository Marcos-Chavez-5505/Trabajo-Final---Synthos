import { Pressable, ScrollView, Text } from "react-native";
import { colors, fontWeight, radius, spacing, text } from "../../theme";
import { SEARCH_TABS_LIST } from "./constants";

export default function SearchTabs({ tab, onSelect }) {
	return (
		<ScrollView
			horizontal
			showsHorizontalScrollIndicator={false}
			style={{ flexGrow: 0, marginTop: spacing.md }}
			contentContainerStyle={{ flexDirection: "row", gap: 8, marginBottom: 16 }}
			accessibilityRole="tablist"
			accessibilityLabel="Parámetros de búsqueda"
		>
			{SEARCH_TABS_LIST.map((chip) => {
				const isActive = tab === chip.key;

				return (
					<Pressable
						key={chip.key}
						onPress={() => onSelect?.(chip.key)}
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
								...text.medium,
								fontWeight: fontWeight.bold,
								color: isActive ? colors.background : colors.textPrimary,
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
