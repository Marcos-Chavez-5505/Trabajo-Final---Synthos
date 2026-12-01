import { useEffect, useRef } from "react";
import { Text, useWindowDimensions, View } from "react-native";
import {
	usePlayer,
	useRecommendationContext,
} from "@synthos/shared";
import RecommendationCard from "../RecommendationCard/RecommendationCard";
import Pagination from "../../ui/Pagination/Pagination";
import Button from "../../ui/Button";
import { showActionError } from "../../../lib/toastMessages";
import { RECOMMENDATION_SECTION_STYLES as styles } from "./RecommendationSection.styles";

const WIDE_BREAKPOINT = 600;

/**
 * Sección de recomendaciones de un perfil.
 *
 * Se monta dentro de un `RecommendationProvider` y usa el `PlayerContext`
 * global. No crea un scroll propio: la lista se renderiza dentro del
 * `ScrollView` de la pantalla y la paginación cambia la página del hook.
 *
 * @param {object} props
 * @param {string} props.emptyMessage
 * @param {(author: object) => void} [props.onOpenAuthor]
 * @param {object|Array} [props.style]
 * @param {import("react").RefObject<import("react-native").ScrollView>} [props.scrollViewRef]
 */
export default function RecommendationSection({
	emptyMessage,
	onOpenAuthor,
	style,
	scrollViewRef,
}) {
	const { width } = useWindowDimensions();
	const {
		items,
		loading,
		error,
		retry,
		page,
		totalPages,
		setPage,
	} = useRecommendationContext();
	const { song: currentSong, isPlaying, playSongs, togglePlay } = usePlayer();
	const sectionYRef = useRef(0);
	const isWide = width >= WIDE_BREAKPOINT;
	const sectionStyle = [
		styles.section,
		isWide && styles.wideSection,
		style,
	];

	const goToPage = (nextPage) => {
		if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;
		setPage(nextPage);
		scrollViewRef?.current?.scrollTo({
			y: sectionYRef.current,
			animated: true,
		});
	};

	useEffect(() => {
		if (error) {
			showActionError(error, "recommendations:load", { retry });
		}
	}, [error, retry]);

	if (loading && items.length === 0) {
		return (
			<View
				style={sectionStyle}
				accessible
				accessibilityLabel="Cargando recomendaciones"
			>
				<View style={styles.skeletons}>
					{[0, 1, 2].map((index) => (
						<View
							key={index}
							style={styles.skeletonCard}
							accessible={false}
							importantForAccessibility="no-hide-descendants"
						>
							<View style={styles.skeletonAuthor}>
								<View style={styles.skeletonAvatar} />
								<View style={styles.skeletonName} />
							</View>
							<View style={styles.skeletonMessage} />
						</View>
					))}
				</View>
			</View>
		);
	}

	if (error) {
		return (
			<View style={sectionStyle}>
				<View style={styles.errorCard}>
					<Text style={styles.errorText}>
						No hay recomendaciones por ahora.
					</Text>
					<Button variant="secondary" onPress={retry}>
						Reintentar
					</Button>
				</View>
			</View>
		);
	}

	if (items.length === 0) {
		return (
			<View style={sectionStyle}>
				<Text style={styles.empty}>
					{emptyMessage ?? "Todavía no hay recomendaciones por acá."}
				</Text>
			</View>
		);
	}

	function isCurrent(songId) {
		return String(currentSong?.id) === String(songId);
	}

	function handlePlay(recommendation) {
		const song = recommendation.song;
		if (!song) return;

		// Si ya es la que suena, es toggle: pausar/reanudar sin recargar la cola.
		if (isCurrent(song.id)) {
			togglePlay();
			return;
		}

		// Canción suelta recomendada: el origen es esa recomendación.
		playSongs([song], 0, {
			type: "recommendation",
			id: recommendation.author?.id ?? null,
			label: recommendation.author?.username ?? null,
		});
	}

	return (
		<View
			style={sectionStyle}
			onLayout={(event) => {
				sectionYRef.current = event.nativeEvent.layout.y;
			}}
		>
			<View style={styles.list}>
				{items.map((recommendation) => {
					const song = recommendation.song;
					const playing = Boolean(
						song && isCurrent(song.id) && isPlaying,
					);

					return (
						<RecommendationCard
							key={recommendation.id}
							recommendation={recommendation}
							wide={isWide}
							playing={playing}
							onTogglePlay={() => handlePlay(recommendation)}
							onOpenAuthor={onOpenAuthor}
						/>
					);
				})}
			</View>

			{totalPages > 1 ? (
				<Pagination
					page={page}
					totalPages={totalPages}
					onPageChange={goToPage}
				/>
			) : null}
		</View>
	);
}

export { WIDE_BREAKPOINT };
