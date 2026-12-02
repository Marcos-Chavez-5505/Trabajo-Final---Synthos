import { ImageBackground, Pressable, Text, View } from "react-native";
import { usePlayer } from "@synthos/shared";
import ProgressBar from "../../player/ProgressBar/ProgressBar";
import {
	HeartIcon,
	HeartOutlineIcon,
	NextIcon,
	PauseIcon,
	PlayIcon,
	StopIcon,
	VolumeIcon,
	VolumeOffIcon,
} from "../../icons";
import { colors } from "../../../theme";
import { ROOM_PLAYER_STYLES as styles } from "./RoomPlayer.styles";

const NOOP = () => {};

/**
 * Reproductor de la sala. Presenta el estado del PlayerContext global (modo
 * sala): no crea un reproductor propio.
 *
 * - Anfitriona: controles (detener, play/pausa, siguiente) y barra con seek.
 * - Resto: "Votar para saltar", barra de solo lectura y calificación.
 */
export default function RoomPlayer({
	isHost,
	playing,
	canPlay,
	hasSong,
	isBlocked,
	onResume,
	onControl,
	controlPending,
	votes,
	required,
	voted,
	onVoteSkip,
	voting,
	rated,
	rating,
	onRate,
	ratingValue,
	setRatingValue,
}) {
	const { song, seek, isMuted, toggleMute } = usePlayer();

	return (
		<View style={styles.container}>
			<View style={styles.topRow}>
				{song?.coverUrl ? (
					<ImageBackground
						source={{ uri: song.coverUrl }}
						style={styles.cover}
						imageStyle={styles.coverImage}
						resizeMode="cover"
					>
						<PlayPauseIcon
							playing={playing}
							size={22}
							color={colors.lighter}
						/>
					</ImageBackground>
				) : (
					<View style={styles.cover}>
						<PlayPauseIcon
							playing={playing}
							size={26}
							color={colors.surface}
						/>
					</View>
				)}

				<View style={styles.textBlock}>
					<Text style={styles.title} numberOfLines={1}>
						{song?.title ?? "Nada reproduciendo"}
					</Text>
					<Text style={styles.artist} numberOfLines={1}>
						{song?.artist ?? "La sala todavía no empezó a reproducir"}
					</Text>
				</View>

				<Pressable
					onPress={toggleMute}
					style={({ pressed }) => [
						styles.muteButton,
						pressed && styles.pressed,
					]}
					accessibilityRole="button"
					accessibilityState={{ selected: isMuted }}
					accessibilityLabel={isMuted ? "Activar sonido" : "Silenciar"}
				>
					{isMuted ? (
						<VolumeOffIcon size={20} color={colors.surface} />
					) : (
						<VolumeIcon size={20} color={colors.surface} />
					)}
				</Pressable>
			</View>

			<ProgressBar
				onSeek={isHost ? seek : NOOP}
				disabled={!isHost}
				style={styles.progress}
			/>

			{isBlocked ? (
				<Pressable
					onPress={onResume}
					style={({ pressed }) => [
						styles.resumeButton,
						pressed && styles.pressed,
					]}
					accessibilityRole="button"
				>
					<Text style={styles.resumeText}>Tocar para escuchar</Text>
				</Pressable>
			) : null}

			<View style={styles.controlsRow}>
				{isHost ? (
					<HostControls
						playing={playing}
						canPlay={canPlay}
						hasSong={hasSong}
						disabled={controlPending}
						onControl={onControl}
					/>
				) : (
					<Pressable
						onPress={onVoteSkip}
						disabled={voted || !hasSong || voting}
						style={({ pressed }) => [
							styles.voteButton,
							pressed && !voted && styles.pressed,
							(voted || !hasSong || voting) && styles.disabled,
						]}
						accessibilityRole="button"
						accessibilityState={{ disabled: voted || !hasSong || voting }}
					>
						<Text style={styles.voteText}>
							{voted ? "Ya votaste para saltar" : "Votar para saltar"}
						</Text>
					</Pressable>
				)}
			</View>

			<Text style={styles.votes}>
				Votos para saltar:{" "}
				<Text style={styles.votesValue}>
					{votes} / {required}
				</Text>
			</Text>

			{!isHost ? (
				<RateHost
					rated={rated}
					rating={rating}
					onRate={onRate}
					ratingValue={ratingValue}
					setRatingValue={setRatingValue}
				/>
			) : null}
		</View>
	);
}

function PlayPauseIcon({ playing, size, color = colors.textPrimary }) {
	const Icon = playing ? PauseIcon : PlayIcon;

	return <Icon size={size} color={color} />;
}

function HostControls({ playing, canPlay, hasSong, disabled, onControl }) {
	return (
		<>
			<Pressable
				onPress={() => onControl("stop")}
				disabled={disabled || !hasSong}
				style={({ pressed }) => [
					styles.controlButton,
					pressed && !disabled && styles.controlPressed,
					(disabled || !hasSong) && styles.disabled,
				]}
				accessibilityRole="button"
				accessibilityLabel="Detener la reproducción"
				accessibilityState={{ disabled: disabled || !hasSong }}
			>
				<StopIcon size={24} color={colors.textPrimary} />
			</Pressable>

			<Pressable
				onPress={() => onControl(playing ? "pause" : "play")}
				disabled={disabled || !canPlay}
				style={({ pressed }) => [
					styles.controlButton,
					pressed && !disabled && styles.controlPressed,
					(disabled || !canPlay) && styles.disabled,
				]}
				accessibilityRole="button"
				accessibilityLabel={
					playing ? "Pausar para todos" : "Reproducir para todos"
				}
				accessibilityState={{ disabled: disabled || !canPlay }}
			>
				<PlayPauseIcon playing={playing} size={32} />
			</Pressable>

			<Pressable
				onPress={() => onControl("next")}
				disabled={disabled || !canPlay}
				style={({ pressed }) => [
					styles.controlButton,
					pressed && !disabled && styles.controlPressed,
					(disabled || !canPlay) && styles.disabled,
				]}
				accessibilityRole="button"
				accessibilityLabel="Siguiente canción para todos"
				accessibilityState={{ disabled: disabled || !canPlay }}
			>
				<NextIcon size={24} color={colors.textPrimary} />
			</Pressable>
		</>
	);
}

function RateHost({ rated, rating, onRate, ratingValue, setRatingValue }) {
	if (rated) {
		return (
			<View style={styles.ratedRow}>
				<HeartIcon size={16} color={colors.salmon} />
				<Text style={styles.ratedText}>Calificaste al anfitrión</Text>
			</View>
		);
	}

	return (
		<View style={styles.rateRow}>
			<Text style={styles.rateLabel}>Calificá al anfitrión</Text>

			<View style={styles.hearts}>
				{[1, 2, 3, 4, 5].map((star) => {
					const Icon = star <= ratingValue ? HeartIcon : HeartOutlineIcon;

					return (
						<Pressable
							key={star}
							onPress={() => onRate(star)}
							onPressIn={() => setRatingValue(star)}
							onPressOut={() => setRatingValue(0)}
							disabled={rating}
							style={({ pressed }) => [
								styles.heartButton,
								pressed && styles.pressed,
								rating && styles.disabled,
							]}
							accessibilityRole="button"
							accessibilityLabel={`Calificar con ${star} ${
								star === 1 ? "corazón" : "corazones"
							}`}
							accessibilityState={{ disabled: rating }}
						>
							<Icon size={20} color={colors.salmon} />
						</Pressable>
					);
				})}
			</View>
		</View>
	);
}
