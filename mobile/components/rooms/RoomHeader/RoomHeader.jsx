import { useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
} from "../../ui/Avatar/Avatar";
import MenuSheet from "../../ui/MenuSheet";
import HostRatingBadge from "../../social/HostRatingBadge/HostRatingBadge";
import RoomGenres from "../RoomGenres/RoomGenres";
import {
	CrownIcon,
	EllipsisIcon,
	HeadphonesIcon,
	LogoutIcon,
	TrashIcon,
} from "../../icons";
import { colors, spacing } from "../../../theme";
import { copyText } from "../../../lib/clipboard";
import { showSuccess } from "../../../lib/toastMessages";
import { ROOM_HEADER_STYLES as styles } from "./RoomHeader.styles";

/**
 * Cabecera del detalle de sala: portada, código, nombre, anfitriona, géneros
 * y el menú de la sala.
 *
 * El menú de tres puntitos muestra "Cerrar sala" a la anfitriona y
 * "Salir de la sala" al resto.
 */
export default function RoomHeader({
	room,
	host,
	isHost,
	busy,
	onCloseRoom,
	onLeave,
	onHostPress,
}) {
	const [menuOpen, setMenuOpen] = useState(false);
	const pendingActionRef = useRef(null);

	// Cerrar el sheet antes de abrir el Alert de confirmación evita superponer
	// dos modales.
	function handleDismissed() {
		const pending = pendingActionRef.current;

		if (!pending) return;

		pendingActionRef.current = null;
		pending();
	}

	// El detalle no siempre trae la cantidad de calificaciones: si hay
	// promedio, al menos una persona calificó.
	const ratingsCount =
		room.ratingsCount > 0 ? room.ratingsCount : room.hostRating ? 1 : 0;

	async function handleCopyCode() {
		const copied = await copyText(room.code);

		if (copied) showSuccess("room:code:copy");
	}

	return (
		<View style={styles.container}>
			<View style={styles.topRow}>
				<View style={styles.cover}>
					<HeadphonesIcon size={40} color={colors.surface} />
				</View>

				<View style={styles.info}>
					<Text style={styles.name} numberOfLines={2}>
						{room.name}
					</Text>

					{host ? (
						<Pressable
							onPress={onHostPress}
							disabled={!onHostPress}
							style={styles.host}
							accessibilityRole={onHostPress ? "button" : undefined}
							accessibilityLabel={
								onHostPress
									? `Anfitrión: ${host.username}. Ver perfil`
									: `Anfitrión: ${host.username}`
							}
						>
							<View style={styles.hostAvatar}>
								<Avatar size={40}>
									<AvatarImage uri={host.avatarUrl} name={host.username} />
									<AvatarFallback name={host.username} />
								</Avatar>

								<View style={styles.crownBadge}>
									<CrownIcon size={12} color={colors.lighter} />
								</View>
							</View>

							<View style={styles.hostText}>
								<Text style={styles.hostName} numberOfLines={1}>
									{host.username}
								</Text>
								<HostRatingBadge
									hostRating={room.hostRating}
									hostRatingsCount={ratingsCount}
									alwaysShow
									size={16}
								/>
							</View>
						</Pressable>
					) : null}
				</View>

				<Pressable
					onPress={() => setMenuOpen(true)}
					disabled={busy}
					style={({ pressed }) => [
						styles.iconButton,
						pressed && !busy && styles.pressed,
						busy && styles.disabled,
					]}
					accessibilityRole="button"
					accessibilityLabel="Opciones de la sala"
					hitSlop={spacing.md}
				>
					<EllipsisIcon size={20} color={colors.textPrimary} />
				</Pressable>
			</View>

			<Text style={styles.code}>
				Código de sala:{" "}
				<Text
					style={styles.codeValue}
					onPress={handleCopyCode}
					accessibilityRole="button"
					accessibilityLabel={`Copiar código de sala ${room.code}`}
					accessibilityHint="Copia el código al portapapeles"
				>
					{room.code}
				</Text>
				{room.isPrivate ? (
					<Text style={styles.private}> · Privada</Text>
				) : null}
			</Text>

			<View style={styles.genres}>
				<RoomGenres genres={room.genres} surface="surfaceLight" />
			</View>

			{room.description ? (
				<Text style={styles.description} numberOfLines={2}>
					{room.description}
				</Text>
			) : null}

			<MenuSheet
				open={menuOpen}
				onClose={() => setMenuOpen(false)}
				onDismissed={handleDismissed}
				title="Opciones de la sala"
				actions={
					isHost
						? [
								{
									key: "close",
									label: "Cerrar sala",
									Icon: TrashIcon,
									destructive: true,
									onPress: () => {
										pendingActionRef.current = onCloseRoom;
									},
								},
							]
						: [
								{
									key: "leave",
									label: "Salir de la sala",
									Icon: LogoutIcon,
									onPress: () => {
										pendingActionRef.current = onLeave;
									},
								},
							]
				}
			/>
		</View>
	);
}
