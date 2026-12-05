import { useEffect, useState } from "react";
import { AccessibilityInfo, ImageBackground, Pressable, Text, View } from "react-native";
import { usePlayer } from "@synthos/shared";
import ProgressBar from "../../player/ProgressBar/ProgressBar";
import {
	CheckIcon,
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
 * - Anfitrión: controles (detener, play/pausa, siguiente).
 * - Resto: "Votar para saltar" y calificación.
 * - Todos: barra de progreso de solo lectura (la sala suena sincronizada).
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
	const { song, isMuted, toggleMute } = usePlayer();
	const missingVotes = Math.max(required - votes, 0);
	const songTitle = song?.title;
	const songArtist = song?.artist;

	useEffect(() => {
		if (!songTitle) return;
		AccessibilityInfo.announceForAccessibility(`Sonando: ${songTitle}, de ${songArtist}`);
	}, [songTitle, songArtist]);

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
					hitSlop={4}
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

			<ProgressBar onSeek={NOOP} disabled style={styles.progress} />
			<Text
				style={styles.progressHint}
				importantForAccessibility="no"
				accessibilityElementsHidden
			>
				La sala suena sincronizada: no se puede adelantar ni retroceder
			</Text>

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

			<Text
				style={styles.votes}
				accessibilityLiveRegion="polite"
				accessibilityLabel={`Votos para saltar: ${votes} de ${required}${
					hasSong && missingVotes > 0
						? `. ${missingVotes === 1 ? "Falta 1 voto" : `Faltan ${missingVotes} votos`} para saltar`
						: ""
				}`}
			>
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
	const [selected, setSelected] = useState(0);
	const shown = ratingValue || selected;
	const heartsLabel = (value) => `${value} ${value === 1 ? "corazón" : "corazones"}`;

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
			<Text style={styles.rateLabel}>{"Califica al\nanfitrión"}</Text>

			<View style={styles.hearts}>
				{[1, 2, 3, 4, 5].map((star) => {
					const Icon = star <= shown ? HeartIcon : HeartOutlineIcon;

					return (
						<Pressable
							key={star}
							onPress={() => setSelected(star)}
							onPressIn={() => setRatingValue(star)}
							onPressOut={() => setRatingValue(0)}
							disabled={rating}
							style={({ pressed }) => [
								styles.heartButton,
								pressed && styles.pressed,
								rating && styles.disabled,
							]}
							accessibilityRole="button"
							accessibilityLabel={heartsLabel(star)}
							accessibilityState={{ disabled: rating, selected: star === selected }}
						>
							<Icon size={20} color={colors.salmon} />
						</Pressable>
					);
				})}
			</View>

			<View style={styles.checkSlot}>
				{selected > 0 ? (
					<Pressable
						onPress={() => onRate(selected)}
						disabled={rating}
						hitSlop={8}
						style={({ pressed }) => [
							styles.checkButton,
							pressed && styles.pressed,
							rating && styles.disabled,
						]}
						accessibilityRole="button"
						accessibilityLabel={`Enviar calificación: ${heartsLabel(selected)}`}
						accessibilityState={{ disabled: rating }}
					>
						<CheckIcon size={18} color={colors.lighter} />
					</Pressable>
				) : null}
			</View>
		</View>
	);
}
