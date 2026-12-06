import { Pressable, Text, View } from "react-native";
import { colors, fontWeight, radius, spacing, text } from "../../theme";

const OPTIONS = [
	{ value: "username", label: "Nombre" },
	{ value: "genre", label: "Género más escuchado" },
];

export default function PeopleSearchFilter({ value, onChange }) {
	return (
		<View
			accessibilityRole="radiogroup"
			accessibilityLabel="Buscar personas por"
			style={{
				flexDirection: "row",
				flexWrap: "wrap",
				justifyContent: "center",
				gap: 8,
				marginTop: -spacing.sm,
				marginBottom: 16,
			}}
		>
			{OPTIONS.map((option) => {
				const checked = value === option.value;

				return (
					<Pressable
						key={option.value}
						onPress={() => onChange(option.value)}
						accessibilityRole="radio"
						accessibilityState={{ checked }}
						hitSlop={{ top: 9, bottom: 9 }}
						style={{
							borderRadius: radius.full,
							paddingHorizontal: spacing.md,
							paddingVertical: 6,
							backgroundColor: checked ? colors.plaster : colors.surfaceLight,
						}}
					>
						<Text
							style={{
								...text.medium,
								fontWeight: fontWeight.bold,
								color: checked ? colors.background : colors.textPrimary,
							}}
						>
							{option.label}
						</Text>
					</Pressable>
				);
			})}
		</View>
	);
}
