import { useCallback, useEffect, useRef, useState } from "react";
import {
	ActivityIndicator,
	Pressable,
	ScrollView,
	Text,
	View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import {
	getRoomById,
	getPlayback,
	controlPlayback,
	voteSkip,
	leaveRoom,
	closeRoom,
	kickMember,
	rateHost,
	useAuth,
	useRoomPlayback,
	useRoomAccessGuard,
	connectSocket,
	joinRoomChannel,
	leaveRoomChannel,
	subscribeToRoomEvent,
} from "@synthos/shared";
import RoomHeader from "../../components/rooms/RoomHeader/RoomHeader";
import RoomPlayer from "../../components/rooms/RoomPlayer/RoomPlayer";
import RoomPlaylist from "../../components/rooms/RoomPlaylist/RoomPlaylist";
import RoomMembers from "../../components/rooms/RoomMembers/RoomMembers";
import BackButton from "../../components/ui/BackButton/BackButton";
import ConfirmDialog from "../../components/ui/ConfirmDialog/ConfirmDialog";
import {
	showActionError,
	showRoomAccessLost,
	showRoomLeft,
	showRoomMemberKicked,
	showSuccess,
} from "../../lib/toastMessages";
import { ROOM_DETAIL_STYLES as styles } from "./RoomDetail.styles";
import { colors } from "../../theme";

const PLAYBACK_FALLBACK = {
	songId: null,
	status: "stopped",
	positionMs: 0,
	updatedAt: 0,
};

export default function RoomDetailScreen({ route }) {
	const navigation = useNavigation();
	const { id } = route.params ?? {};
	const { user } = useAuth();
	const viewerId = String(user?.id ?? "");

	const [room, setRoom] = useState(null);
	const [votes, setVotes] = useState({ voters: [], required: 0, hasVoted: false });
	const [onlineIds, setOnlineIds] = useState(() => new Set());
	const [loading, setLoading] = useState(true);
	const [loadVersion, setLoadVersion] = useState(0);
	const retryLoad = useCallback(() => setLoadVersion((prev) => prev + 1), []);
	const [pending, setPending] = useState("");
	const [loaded, setLoaded] = useState(false);
	const [ratedAtLoad, setRatedAtLoad] = useState(false);
	const [rated, setRated] = useState(false);
	const [ratingValue, setRatingValue] = useState(0);
	const [confirm, setConfirm] = useState(null);
	const [forcedExit, setForcedExit] = useState(null);

	const membership = room?.members?.find((m) => String(m.userId) === viewerId);
	const isHost = membership?.role === "host";
	const host = room?.members?.find((m) => m.role === "host");

	const isFocused = useIsFocused();
	const mountedRef = useRef(true);
	const focusedRef = useRef(isFocused);

	useEffect(() => {
		focusedRef.current = isFocused;
	}, [isFocused]);

	useEffect(() => {
		mountedRef.current = true;

		return () => {
			mountedRef.current = false;
		};
	}, []);

	// Pérdida de acceso (inactividad, kick, 403 de la API o `join-room` al
	// reconectar): un único aviso y, solo si la pantalla sigue al frente, volver
	// al listado. El `reset` deja "Main > Rooms" como única ruta, así que atrás
	// no regresa a la sala perdida.
	const { reportError } = useRoomAccessGuard(id, {
		onLost: (reason) => {
			if (!mountedRef.current) return;

			showRoomAccessLost(reason);

			if (!focusedRef.current) return;

			navigation.reset({
				index: 0,
				routes: [{ name: "Main", params: { screen: "Rooms" } }],
			});
		},
	});

	useEffect(() => {
		let active = true;
		setLoading(true);

		getRoomById(id)
			.then((found) => {
				if (!active) return;
				if (!found) {
					showActionError({ status: 404 }, "room:load", { retry: retryLoad });
					setLoading(false);
					return;
				}
				setRoom(found);
				setRatedAtLoad(Boolean(found.viewerHasRated));
				setRated(false);
				setLoaded(true);
				setLoading(false);
			})
			.catch((cause) => {
				if (!active) return;

				// Pérdida de acceso: el guard ya avisó y redirigió.
				if (reportError(cause)) return;

				setLoading(false);
				showActionError(cause, "room:load", { retry: retryLoad });
			});

		return () => {
			active = false;
		};
	}, [id, reportError, retryLoad, loadVersion]);

	const requestNext = useCallback(() => {
		controlPlayback(id, "next").catch((cause) =>
			showActionError(cause, "room:control"),
		);
	}, [id]);

	// Refresca la sala (y con ella room.songs) sin tocar `loading` para que la
	// pantalla no parpadee cuando la playlist fuente cambia desde otra pantalla.
	const refreshRoom = useCallback(() => {
		getRoomById(id)
			.then((found) => {
				if (found) setRoom(found);
			})
			.catch(() => {});
	}, [id]);

	const { playback, isBlocked, resume: resumeAudio, sync: syncPlayback } =
		useRoomPlayback({
			roomId: id,
			roomName: room?.name,
			songs: room?.songs ?? [],
			isHost,
			onEnded: isHost ? requestNext : null,
		});

	const syncPlaybackRef = useRef(syncPlayback);
	useEffect(() => {
		syncPlaybackRef.current = syncPlayback;
	}, [syncPlayback]);

	useEffect(() => {
		if (!id) return undefined;
		connectSocket();
		joinRoomChannel(id);
		return () => {
			leaveRoomChannel(id);
		};
	}, [id]);

	useEffect(() => {
		if (!loaded) return undefined;

		let active = true;

		getPlayback(id)
			.then((data) => {
				if (!active) return;
				syncPlaybackRef.current(data.playback);
				setVotes(data.skipVotes);
			})
			.catch((cause) => {
				if (active) reportError(cause);
			});

		const offJoined = subscribeToRoomEvent("joined-room", (payload) => {
			if (!active) return;
			if (Number(payload?.roomId) !== Number(id)) return;
			getPlayback(id)
				.then((data) => {
					if (!active) return;
					syncPlaybackRef.current(data.playback);
					setVotes(data.skipVotes);
				})
				.catch(() => {});
		});

		const offMembers = subscribeToRoomEvent("room:members", (members) => {
			if (!active) return;
			const parsed = members.map((raw) => ({
				userId: String(raw.idUser ?? raw.id_user ?? raw.user?.id),
				username: raw.user?.username ?? "",
				avatarUrl: raw.user?.pictureUrl ?? null,
				role: raw.role,
			}));
			setRoom((cur) =>
				cur ? { ...cur, members: parsed, membersCount: parsed.length } : cur,
			);
		});

		const offSkip = subscribeToRoomEvent("room:skip-votes", (payload) => {
			if (!active) return;
			const voters = (payload?.voters ?? []).map(String);
			setVotes({
				voters,
				required: Number(payload?.required ?? 0),
				hasVoted: voters.includes(viewerId),
			});
		});

		const offOnline = subscribeToRoomEvent("room:online", (payload) => {
			if (!active) return;
			if (Number(payload?.roomId) !== Number(id)) return;
			setOnlineIds(new Set((payload?.userIds ?? []).map(String)));
		});

		const offRating = subscribeToRoomEvent("room:rating", (payload) => {
			if (!active) return;
			const avg = Number(payload?.avgRating ?? 0);
			setRoom((cur) =>
				cur ? { ...cur, hostRating: avg === 0 ? null : avg } : cur,
			);
		});

		const offClosed = subscribeToRoomEvent("room:closed", () => {
			if (!active) return;
			setForcedExit({
				title: "La sala se cerró",
				message:
					"Esta sala ya no está disponible. Podés volver al listado para buscar otra.",
			});
		});

		const offPlaylistUpdated = subscribeToRoomEvent(
			"room:playlist-updated",
			(payload) => {
				if (!active) return;
				if (Number(payload?.roomId) !== Number(id)) return;
				refreshRoom();
			},
		);

		return () => {
			active = false;
			offJoined();
			offMembers();
			offSkip();
			offOnline();
			offRating();
			offClosed();
			offPlaylistUpdated();
		};
	}, [id, loaded, viewerId, reportError, refreshRoom]);

	const runAction = useCallback(
		async (name, action, toastKey) => {
			setPending(name);
			try {
				await action();
			} catch (cause) {
				// Si el 403 es pérdida de acceso, el guard ya avisó y redirigió.
				if (!reportError(cause)) showActionError(cause, toastKey);
			} finally {
				setPending("");
			}
		},
		[reportError],
	);

	function handleControl(action) {
		runAction(action, async () => {
			const result = await controlPlayback(id, action);
			if (result) syncPlaybackRef.current(result);
		}, "room:control");
	}

	function handlePlaySong(songId) {
		if (!isHost) return;
		runAction("play-song", async () => {
			const result = await controlPlayback(id, "play-song", songId);
			if (result) syncPlaybackRef.current(result);
		}, "room:play-song");
	}

	function handleVoteSkip() {
		runAction("vote", async () => {
			const result = await voteSkip(id);
			setVotes(result.skipVotes);
		}, "room:vote");
	}

	function handleRate(value) {
		if (!value || value < 1 || value > 5) return;
		runAction("rate", async () => {
			setRated(await rateHost(id, value));
		}, "room:rate");
	}

	function handleLeave() {
		setConfirm({
			title: "¿Salir de la sala?",
			description: isHost
				? "Sos la anfitriona: al salir, la sala se cierra para todos."
				: "Dejás de escuchar con el resto.",
			actionLabel: isHost ? "Cerrar y salir" : "Salir",
			destructive: isHost,
			onConfirm: () =>
				runAction(
					"leave",
					async () => {
						await leaveRoom(id);
						showRoomLeft(isHost, room.isPrivate);
						navigation.goBack();
					},
					"room:leave",
				),
		});
	}

	function handleClose() {
		setConfirm({
			title: "¿Cerrar la sala?",
			description: "Se termina para todos. Esta acción no se puede deshacer.",
			actionLabel: "Cerrar la sala",
			destructive: true,
			onConfirm: () =>
				runAction(
					"close",
					async () => {
						await closeRoom(id);
						showSuccess("room:close");
						navigation.goBack();
					},
					"room:close",
				),
		});
	}

	function handleKick(targetId, username) {
		setConfirm({
			title: `¿Sacar a ${username || "este usuario"} de la sala?`,
			description:
				"Va a salir de la sala y dejará de escuchar con el resto.",
			actionLabel: "Sacar",
			destructive: true,
			onConfirm: () =>
				runAction(
					`kick:${targetId}`,
					async () => {
						await kickMember(id, targetId);
						setRoom((current) =>
							current
								? {
										...current,
										members: current.members.filter(
											(member) => String(member.userId) !== String(targetId),
										),
										membersCount: Math.max(0, current.members.length - 1),
									}
								: current,
						);
						showRoomMemberKicked(username);
					},
					"room:kick",
				),
		});
	}

	function openMemberProfile(member) {
		if (!member?.userId) return;

		if (String(member.userId) === viewerId) {
			navigation.navigate("Profile");
			return;
		}

		navigation.navigate("ProfilePublic", { userId: member.userId });
	}

	if (loading) {
		return (
			<View style={styles.loadingContainer}>
				<ActivityIndicator color={colors.fucsia} />
				<StatusBar style="light" />
			</View>
		);
	}

	if (!room) {
		return (
			<View style={styles.container}>
				<ScrollView contentContainerStyle={styles.scroll}>
					<BackButton onPress={() => navigation.goBack()} />
					<View style={styles.errorBox}>
						<Text style={styles.errorText}>No hay una sala para mostrar.</Text>
						<Pressable onPress={retryLoad} style={styles.backButton}>
							<Text style={styles.backButtonText}>Reintentar</Text>
						</Pressable>
					</View>
				</ScrollView>
				<StatusBar style="light" />
			</View>
		);
	}

	const effectivePlayback = playback ?? PLAYBACK_FALLBACK;
	const playing = effectivePlayback.status === "playing";
	const canPlay = (room.songs?.length ?? 0) > 0;
	const hasSong =
		Boolean(effectivePlayback.songId) && effectivePlayback.status !== "stopped";
	const nonHostCount = (room.members ?? []).filter((m) => m.role !== "host").length;
	const required =
		votes.required > 0 ? votes.required : Math.floor(nonHostCount / 2) + 1;

	return (
		<View style={styles.container}>
			<ScrollView contentContainerStyle={styles.scroll}>
				<BackButton onPress={() => navigation.goBack()} />

				<RoomHeader
					room={room}
					host={host}
					isHost={isHost}
					busy={Boolean(pending)}
					onCloseRoom={handleClose}
					onLeave={handleLeave}
					onHostPress={host ? () => openMemberProfile(host) : undefined}
				/>

				<RoomPlayer
					isHost={isHost}
					playing={playing}
					canPlay={canPlay}
					hasSong={hasSong}
					isBlocked={isBlocked}
					onResume={resumeAudio}
					onControl={handleControl}
					controlPending={Boolean(pending)}
					votes={votes.voters.length}
					required={required}
					voted={votes.hasVoted}
					onVoteSkip={handleVoteSkip}
					voting={pending === "vote"}
					rated={rated || ratedAtLoad}
					rating={pending === "rate"}
					onRate={handleRate}
					ratingValue={ratingValue}
					setRatingValue={setRatingValue}
				/>

				<RoomPlaylist
					room={room}
					currentSongId={effectivePlayback.songId}
					isHost={isHost}
					onPlaySong={handlePlaySong}
					disabled={Boolean(pending)}
				/>

				<RoomMembers
					room={room}
					viewerId={viewerId}
					isHost={isHost}
					onlineIds={onlineIds}
					onKick={handleKick}
					onMemberPress={openMemberProfile}
				/>
			</ScrollView>

			<ConfirmDialog
				open={Boolean(confirm)}
				onOpenChange={(open) => {
					if (!open) setConfirm(null);
				}}
				title={confirm?.title ?? "Confirmar acción"}
				description={confirm?.description ?? ""}
				actionLabel={confirm?.actionLabel ?? "Confirmar"}
				destructive={Boolean(confirm?.destructive)}
				onConfirm={() => {
					const action = confirm?.onConfirm;

					setConfirm(null);
					action?.();
				}}
			/>

			<ConfirmDialog
				open={Boolean(forcedExit)}
				onOpenChange={(open) => {
					if (!open) {
						setForcedExit(null);
						navigation.goBack();
					}
				}}
				title={forcedExit?.title ?? "Sala no disponible"}
				description={forcedExit?.message ?? "Volvé al listado para continuar."}
				actionLabel="Ir a Salas"
				destructive
				hideCancel
			/>

			<StatusBar style="light" />
		</View>
	);
}