import { Image, Pressable, Text, View } from "react-native";
import { formatShortDate } from "@synthos/shared";
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
} from "../../ui/Avatar/Avatar";
import { PauseIcon, PlayIcon } from "../../icons";
import { colors, spacing } from "../../../theme";
import {
	RECOMMENDATION_CARD_MEASUREMENTS as measurements,
	RECOMMENDATION_CARD_STYLES as styles,
} from "./RecommendationCard.styles";

/**
 * Tarjeta de una recomendación: autor, canción y mensaje.
 *
 * En teléfono el autor queda arriba y la canción debajo; desde 600 dp se
 * muestran en fila (autor hasta 40% y canción ocupando el resto).
 *
 * @param {object} props
 * @param {object} props.recommendation
 * @param {boolean} props.wide
 * @param {boolean} props.playing
 * @param {() => void} props.onTogglePlay
 * @param {(author: object) => void} [props.onOpenAuthor]
 */
export default function RecommendationCard({
	recommendation,
	wide,
	playing,
	onTogglePlay,
	onOpenAuthor,
}) {
	const author = recommendation.author ?? {};
	const song = recommendation.song;
	const username = author.username ?? "Alguien";

	return (
		<View style={styles.card}>
			<View style={[styles.content, wide && styles.contentWide]}>
				<Pressable
					onPress={() => onOpenAuthor?.(author)}
					disabled={!onOpenAuthor}
					style={[styles.author, wide && styles.authorWide]}
					accessibilityRole={onOpenAuthor ? "button" : undefined}
					accessibilityLabel={
						onOpenAuthor ? `Ver perfil de ${username}` : undefined
					}
				>
					<Avatar size={measurements.avatarSize}>
						<AvatarImage uri={author.avatarUrl} name={username} />
						<AvatarFallback name={username} />
					</Avatar>

					<View style={styles.authorText}>
						<Text style={styles.name} numberOfLines={1}>
							{username}
						</Text>
						<Text style={styles.date} numberOfLines={1}>
							{formatShortDate(recommendation.date)}
						</Text>
					</View>
				</Pressable>

				{song ? (
					<View style={[styles.song, wide && styles.songWide]}>
						{song.coverUrl ? (
							<Image
								source={{ uri: song.coverUrl }}
								style={styles.cover}
								resizeMode="cover"
							/>
						) : (
							<View style={[styles.cover, styles.coverFallback]} />
						)}

						<View style={styles.songText}>
							<Text style={styles.songTitle} numberOfLines={1}>
								{song.title}
							</Text>
							<Text style={styles.songArtist} numberOfLines={1}>
								{song.artist}
							</Text>
						</View>

						<Pressable
							onPress={onTogglePlay}
							style={({ pressed }) => [
								styles.playButton,
								pressed && styles.pressed,
							]}
							accessibilityRole="button"
							accessibilityLabel={
								playing
									? `Pausar ${song.title}`
									: `Reproducir ${song.title}`
							}
							accessibilityState={{ selected: playing }}
							hitSlop={spacing.sm}
						>
							{playing ? (
								<PauseIcon
									size={measurements.playIcon}
									color={colors.lighter}
								/>
							) : (
								<PlayIcon
									size={measurements.playIcon}
									color={colors.lighter}
								/>
							)}
						</Pressable>
					</View>
				) : null}
			</View>

			{recommendation.text ? (
				<Text style={styles.message}>{recommendation.text}</Text>
			) : null}
		</View>
	);
}
