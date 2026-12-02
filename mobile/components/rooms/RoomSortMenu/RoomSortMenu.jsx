import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import MenuSheet from "../../ui/MenuSheet";
import {
	Arrow01Icon,
	Arrow10Icon,
	ArrowAZIcon,
	ArrowZAIcon,
	ChevronDownIcon,
} from "../../icons";
import { colors } from "../../../theme";
import { ROOM_SORT_MENU_STYLES as styles } from "./RoomSortMenu.styles";

// Mismas opciones que el frontend (Frontend/src/features/rooms/components/RoomSortMenu.jsx).
const SORT_OPTIONS = [
	{ sort: "name", order: "asc", label: "Nombre · Ascendente", Icon: ArrowAZIcon },
	{ sort: "name", order: "desc", label: "Nombre · Descendente", Icon: ArrowZAIcon },
	{ sort: "rating", order: "asc", label: "Calificación · Ascendente", Icon: Arrow01Icon },
	{ sort: "rating", order: "desc", label: "Calificación · Descendente", Icon: Arrow10Icon },
];

/**
 * Orden del listado de salas. Reemplaza el dropdown de web por el patrón de
 * mobile: un botón que abre un MenuSheet con las cuatro opciones.
 *
 * @param {object} props
 * @param {"name"|"rating"} props.sort
 * @param {"asc"|"desc"} props.order
 * @param {(next: {sort: string, order: string}) => void} props.onChange
 */
export default function RoomSortMenu({ sort, order, onChange }) {
	const [open, setOpen] = useState(false);
	const active = SORT_OPTIONS.find(
		(option) => option.sort === sort && option.order === order,
	);
	const label = active?.label ?? `${sort} · ${order}`;
	const ActiveIcon = active?.Icon;

	function handleSelect(option) {
		if (option.sort === sort && option.order === order) return;

		onChange({ sort: option.sort, order: option.order });
	}

	return (
		<View style={styles.container}>
			<Text style={styles.label}>Ordenar por</Text>

			<Pressable
				onPress={() => setOpen(true)}
				style={({ pressed }) => [
					styles.trigger,
					pressed && styles.triggerPressed,
				]}
				accessibilityRole="button"
				accessibilityLabel={`Ordenar por ${label}`}
				accessibilityHint="Abre las opciones de orden"
				accessibilityState={{ expanded: open }}
				hitSlop={8}
			>
				{ActiveIcon ? (
					<ActiveIcon size={16} color={colors.textPrimary} />
				) : null}
				<Text style={styles.triggerText} numberOfLines={1}>
					{label}
				</Text>
				<ChevronDownIcon size={16} color={colors.textPrimary} />
			</Pressable>

			<MenuSheet
				open={open}
				onClose={() => setOpen(false)}
				title="Ordenar salas"
				actions={SORT_OPTIONS.map((option) => ({
					key: `${option.sort}-${option.order}`,
					label: option.label,
					Icon: option.Icon,
					selected: option.sort === sort && option.order === order,
					onPress: () => handleSelect(option),
				}))}
			/>
		</View>
	);
}
