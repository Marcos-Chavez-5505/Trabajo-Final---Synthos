import { Pressable, ScrollView, Text, View } from "react-native";
import { buildPageRange } from "@synthos/shared";
import { colors } from "../../../theme";
import { ArrowLeftIcon, ArrowRightIcon } from "../../icons";
import { PAGINATION_STYLES as styles } from "./Pagination.styles";

/**
 * Paginación con números (paridad con la web): Anterior [1] [2] … [N] Siguiente.
 * La página activa se marca con Fucsia y el resto con SurfaceLight.
 *
 * Los números van en un ScrollView horizontal para que en pantallas angostas
 * no se desborden; el par Anterior/Siguiente queda siempre visible.
 */
export default function Pagination({
	page,
	totalPages,
	onPageChange,
	disabled = false,
	style,
}) {
	const isFirstPage = page <= 1;
	const isLastPage = page >= totalPages;
	const range = buildPageRange(page, totalPages);

	return (
		<View style={[styles.container, style]}>
			<Pressable
				onPress={() => onPageChange(page - 1)}
				disabled={disabled || isFirstPage}
				style={({ pressed }) => [
					styles.arrowButton,
					(disabled || isFirstPage) && styles.disabled,
					pressed && !disabled && !isFirstPage && styles.pressed,
				]}
				accessibilityRole="button"
				accessibilityLabel="Ir a la página anterior"
				accessibilityState={{ disabled: disabled || isFirstPage }}
			>
				<ArrowLeftIcon size={16} color={colors.textPrimary} />
				<Text style={styles.arrowLabel}>Anterior</Text>
			</Pressable>

			<ScrollView
				horizontal
				showsHorizontalScrollIndicator={false}
				style={styles.pagesScroll}
				contentContainerStyle={styles.pages}
			>
				{range.map((value, index) => {
					if (value === null) {
						return (
							<View key={`ellipsis-${index}`} style={styles.ellipsis}>
								<Text style={styles.ellipsisText}>…</Text>
							</View>
						);
					}

					const isActive = value === page;
					const isDisabled = disabled || isActive;

					return (
						<Pressable
							key={value}
							onPress={() => onPageChange(value)}
							disabled={isDisabled}
							style={({ pressed }) => [
								styles.pageButton,
								isActive && styles.pageButtonActive,
								pressed && !isDisabled && styles.pressed,
							]}
							accessibilityRole="button"
							accessibilityLabel={`Ir a la página ${value}`}
							accessibilityState={{ selected: isActive, disabled: isDisabled }}
						>
							<Text
								style={[
									styles.pageLabel,
									isActive && styles.pageLabelActive,
								]}
							>
								{value}
							</Text>
						</Pressable>
					);
				})}
			</ScrollView>

			<Pressable
				onPress={() => onPageChange(page + 1)}
				disabled={disabled || isLastPage}
				style={({ pressed }) => [
					styles.arrowButton,
					(disabled || isLastPage) && styles.disabled,
					pressed && !disabled && !isLastPage && styles.pressed,
				]}
				accessibilityRole="button"
				accessibilityLabel="Ir a la página siguiente"
				accessibilityState={{ disabled: disabled || isLastPage }}
			>
				<Text style={styles.arrowLabel}>Siguiente</Text>
				<ArrowRightIcon size={16} color={colors.textPrimary} />
			</Pressable>
		</View>
	);
}