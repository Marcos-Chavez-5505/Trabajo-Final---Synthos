import { useCallback, useEffect, useState } from "react";
import {
	ActivityIndicator,
	Pressable,
	ScrollView,
	Text,
	View,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import {
	acceptPlaylistInvitation,
	listReceivedInvitations,
	rejectPlaylistInvitation,
	subscribeToPlaylists,
	useAuth,
} from "@synthos/shared";
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
} from "../../components/ui/Avatar/Avatar";
import { PlaylistIcon } from "../../components/icons";
import { colors } from "../../theme";
import { showActionError, showSuccess } from "../../lib/toastMessages";
import { PLAYLIST_INVITATIONS_STYLES as styles } from "./PlaylistInvitations.styles";

/**
 * Bandeja de invitaciones a playlists colaborativas (tercera sub-pestaña).
 *
 * Solo trae las pendientes: al aceptar o rechazar desaparecen de acá y el
 * `subscribeToPlaylists` que dispara la mutación vuelve a pedir la lista.
 */
export default function PlaylistInvitations({ header }) {
	const navigation = useNavigation();
	const { user } = useAuth();
	const userId = user?.id ?? null;

	const [response, setResponse] = useState({
		key: null,
		invitations: [],
		error: null,
	});
	const [pendingId, setPendingId] = useState(null);
	const [version, setVersion] = useState(0);
	const retryLoad = useCallback(() => setVersion((prev) => prev + 1), []);

	useEffect(() => {
		if (!userId) return undefined;

		let active = true;

		listReceivedInvitations(userId)
			.then((invitations) => {
				if (active) setResponse({ key: userId, invitations, error: null });
			})
			.catch((cause) => {
				if (active) {
					setResponse({ key: userId, invitations: [], error: true });
					showActionError(cause, "playlist:invitations:load", { retry: retryLoad });
				}
			});

		return () => {
			active = false;
		};
	}, [userId, version]);

	useEffect(() => subscribeToPlaylists(() => setVersion((prev) => prev + 1)), []);

	async function handleAccept(invitation) {
		if (pendingId || !userId) return;

		setPendingId(invitation.playlistId);

		try {
			await acceptPlaylistInvitation(userId, invitation.playlistId);
			showSuccess("playlist:invitation:accept");
			navigation.navigate("PlaylistDetail", { id: invitation.playlistId });
		} catch (cause) {
			showActionError(cause, "playlist:invitation:accept", {
				retry: () => handleAccept(invitation),
			});
		} finally {
			setPendingId(null);
		}
	}

	async function handleReject(invitation) {
		if (pendingId || !userId) return;

		setPendingId(invitation.playlistId);

		try {
			await rejectPlaylistInvitation(userId, invitation.playlistId);
			showSuccess("playlist:invitation:reject");
		} catch (cause) {
			showActionError(cause, "playlist:invitation:reject", {
				retry: () => handleReject(invitation),
			});
		} finally {
			setPendingId(null);
		}
	}

	const isCurrent = response.key === userId;
	const invitations = isCurrent ? response.invitations : [];
	const error = isCurrent ? response.error : null;

	if (!isCurrent) {
		return (
			<>
				{header}
				<View style={styles.state}>
					<ActivityIndicator color={colors.textMuted} />
					<Text style={styles.message}>Cargando tus invitaciones…</Text>
				</View>
			</>
		);
	}

	if (error) {
		return (
			<>
				{header}
				<View style={styles.state}>
					<Text style={styles.error}>No hay invitaciones por ahora.</Text>
					<Pressable
						onPress={retryLoad}
						style={styles.retryButton}
						accessibilityRole="button"
					>
						<Text style={styles.retryText}>Reintentar</Text>
					</Pressable>
				</View>
			</>
		);
	}

	if (invitations.length === 0) {
		return (
			<>
				{header}
				<View style={styles.state}>
					<PlaylistIcon size={40} color={colors.textMuted} />
					<Text style={styles.emptyTitle}>No tenés invitaciones</Text>
					<Text style={styles.message}>
						Cuando alguien te invite a una playlist colaborativa, aparece acá
						para aceptarla.
					</Text>
				</View>
			</>
		);
	}

	return (
		<ScrollView
			style={styles.fill}
			contentContainerStyle={styles.list}
			showsVerticalScrollIndicator={false}
		>
			{header}
			{invitations.map((invitation) => (
				<View key={invitation.playlistId} style={styles.card}>
					<View style={styles.cover}>
						<PlaylistIcon size={24} color={colors.textPrimary} />
					</View>

					<View style={styles.info}>
						<Text style={styles.name} numberOfLines={1}>
							{invitation.playlist.name}
						</Text>
						<Pressable
							onPress={() =>
								navigation.navigate("ProfilePublic", {
									userId: invitation.sender.id,
								})
							}
							style={({ pressed }) => [
								styles.senderRow,
								pressed && styles.pressed,
							]}
							accessibilityRole="button"
							accessibilityLabel={`Ver perfil de ${invitation.sender.username}`}
						>
							<Avatar size={20}>
								<AvatarImage
									uri={invitation.sender.avatarUrl}
									name={invitation.sender.username}
								/>
								<AvatarFallback name={invitation.sender.username} />
							</Avatar>
							<Text style={styles.sender} numberOfLines={1}>
								{invitation.sender.username} te invitó
							</Text>
						</Pressable>
					</View>

					<View style={styles.actions}>
						<Pressable
							onPress={() => handleReject(invitation)}
							disabled={pendingId !== null}
							style={({ pressed }) => [
								styles.secondaryButton,
								pressed && styles.pressed,
								pendingId !== null && styles.disabled,
							]}
							accessibilityRole="button"
						>
							<Text style={styles.buttonText}>Rechazar</Text>
						</Pressable>
						<Pressable
							onPress={() => handleAccept(invitation)}
							disabled={pendingId !== null}
							style={({ pressed }) => [
								styles.primaryButton,
								pressed && styles.pressed,
								pendingId !== null && styles.disabled,
							]}
							accessibilityRole="button"
						>
							<Text style={styles.buttonText}>
								{pendingId === invitation.playlistId ? "Uniéndome…" : "Aceptar"}
							</Text>
						</Pressable>
					</View>
				</View>
			))}
		</ScrollView>
	);
}
