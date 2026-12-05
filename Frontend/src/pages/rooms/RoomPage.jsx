import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
	getRoomById,
	getPlayback,
	controlPlayback,
	closeRoom,
	kickMember,
	leaveRoom,
	voteSkip,
	rateHost,
	TOAST_COPY,
} from "@synthos/shared";
import {
	connectSocket,
	joinRoomChannel,
	leaveRoomChannel,
	subscribeToRoomEvent,
} from "@synthos/shared";
import { useAuth } from "@synthos/shared";
import { useRoomPlayback } from "@synthos/shared";
import { useRoomAccessGuard } from "@synthos/shared";
import useBreadcrumbLabel from "@/hooks/useBreadcrumbLabel.js";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog.tsx";
import { toastMessages } from "@/lib/toastMessages.js";
import RoomHeader from "@/features/rooms/components/RoomHeader.jsx";
import RoomPlayer from "@/features/rooms/components/RoomPlayer.jsx";
import RoomPlaylist from "@/features/rooms/components/RoomPlaylist.jsx";
import RoomMembers from "@/features/rooms/components/RoomMembers.jsx";

const PLAYBACK_FALLBACK = {
	songId: null,
	status: "stopped",
	positionMs: 0,
	updatedAt: 0,
};

export default function RoomPage() {
	const { id } = useParams();
	const navigate = useNavigate();
	const { user } = useAuth();
	const viewerId = String(user?.id ?? "");

	const [room, setRoom] = useState(null);
	const [loaded, setLoaded] = useState(false);
	const [loading, setLoading] = useState(true);
	const [loadFailed, setLoadFailed] = useState(false);

	const [votes, setVotes] = useState({
		voters: [],
		required: 0,
		hasVoted: false,
	});
	const [onlineIds, setOnlineIds] = useState(() => new Set());
	const [rated, setRated] = useState(false);
	const [ratedAtLoad, setRatedAtLoad] = useState(false);
	const [ratingValue, setRatingValue] = useState(0);
	const [pending, setPending] = useState("");
	const [confirm, setConfirm] = useState(null);
	const [confirmOpen, setConfirmOpen] = useState(false);
	const [forcedExit, setForcedExit] = useState(null);

	const membership =
		room?.members.find((member) => member.userId === viewerId) ?? null;
	const isHost = membership?.role === "host";
	const host = room?.members.find((member) => member.role === "host") ?? null;

	useBreadcrumbLabel(
		"/salas/:id",
		loading ? undefined : (room?.name ?? null)
	);

	const syncPlaybackRef = useRef(null);

	const requestNext = useCallback(async () => {
		try {
			const next = await controlPlayback(id, "next");
			syncPlaybackRef.current?.(next);
		} catch (cause) {
			toastMessages.roomControlError(cause);
		}
	}, [id]);

	// Refresca la sala (y con ella room.songs) sin tocar `loading` para que la
	// pantalla no parpadee. Se usa cuando la playlist fuente cambia desde otra
	// pantalla (agregar, quitar o reordenar canciones).
	const refreshRoom = useCallback(() => {
		getRoomById(id)
			.then((found) => {
				if (found) setRoom(found);
			})
			.catch(() => {});
	}, [id]);

	const {
		playback,
		isBlocked,
		resume,
		sync: syncPlayback,
	} = useRoomPlayback({
		roomId: id,
		roomName: room?.name,
		songs: room?.songs,
		isHost,
		onEnded: requestNext,
	});

	syncPlaybackRef.current = syncPlayback;

	function goToRooms() {
		navigate("/salas", { replace: true });
	}

	const { reportError } = useRoomAccessGuard(id, {
		onLost: (reason) => {
			toastMessages.roomAccessLost(reason);
			goToRooms();
		},
	});

	useEffect(() => {
		let active = true;

		setLoading(true);
		setLoadFailed(false);

		getRoomById(id)
			.then((found) => {
				if (!active) return;

				if (!found) {
					navigate("/salas", { replace: true });
					return;
				}

				setRoom(found);
				setRatedAtLoad(Boolean(found.viewerHasRated));
				setLoaded(true);
				setLoading(false);
			})
			.catch((cause) => {
				if (!active) return;

				if (reportError(cause)) return;

				toastMessages.roomLoadError(cause);
				setLoadFailed(true);
				setLoading(false);
			});

		return () => {
			active = false;
		};
	}, [id, navigate, reportError]);

	useEffect(() => {
		if (!loaded) return undefined;

		let active = true;

		connectSocket();
		joinRoomChannel(id);

		getPlayback(id)
			.then((data) => {
				if (!active) return;

				syncPlayback(data.playback);
				setVotes(data.skipVotes);
			})
			.catch((cause) => {
				if (active && !reportError(cause)) {
					toastMessages.roomPlaybackError(cause);
				}
			});

		const offJoined = subscribeToRoomEvent("joined-room", (payload) => {
			if (!active || Number(payload?.roomId) !== Number(id)) return;

			getPlayback(id)
				.then((data) => {
					if (!active) return;

					syncPlayback(data.playback);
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

			setRoom((current) =>
				current
					? { ...current, members: parsed, membersCount: parsed.length }
					: current,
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
			if (!active || Number(payload?.roomId) !== Number(id)) return;

			setOnlineIds(new Set((payload?.userIds ?? []).map(String)));
		});

		const offRating = subscribeToRoomEvent("room:rating", (payload) => {
			if (!active) return;

			const avg = Number(payload?.avgRating ?? 0);

			setRoom((current) =>
				current ? { ...current, hostRating: avg === 0 ? null : avg } : current,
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
			leaveRoomChannel(id);
			offJoined();
			offMembers();
			offSkip();
			offOnline();
			offRating();
			offClosed();
			offPlaylistUpdated();
		};
	}, [id, loaded, navigate, viewerId, syncPlayback, reportError, refreshRoom]);

	const effectivePlayback = playback ?? PLAYBACK_FALLBACK;
	const playing = effectivePlayback.status === "playing";

	const canPlay = (room?.songs.length ?? 0) > 0;
	const hasSong =
		Boolean(effectivePlayback.songId) && effectivePlayback.status !== "stopped";

	const runAction = useCallback(
		async (name, action, onError = toastMessages.roomActionError) => {
			setPending(name);

			try {
				await action();
			} catch (cause) {
				if (!reportError(cause)) onError(cause);
			} finally {
				setPending("");
			}
		},
		[reportError],
	);

	function handleLeave() {
		setConfirm({
			title: "¿Salir de la sala?",
			description: isHost
				? "Sos el anfitrión: al salir, la sala se cierra para todos."
				: `Dejás de escuchar con el resto. ${TOAST_COPY.roomLeft[room.isPrivate ? "private" : "public"].description}`,
			actionLabel: isHost ? "Cerrar y salir" : "Salir",
			destructive: isHost,
			onConfirm: () =>
				runAction(
					"leave",
					async () => {
						await leaveRoom(id);

						toastMessages.roomLeft(isHost, room.isPrivate);
						navigate("/salas", { replace: true });
					},
					toastMessages.roomLeaveError,
				),
		});
		setConfirmOpen(true);
	}

	function handleCloseRoom() {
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

						toastMessages.roomClosed();
						navigate("/salas", { replace: true });
					},
					toastMessages.roomCloseError,
				),
		});
		setConfirmOpen(true);
	}

	function handleVoteSkip() {
		runAction(
			"vote",
			async () => {
				const result = await voteSkip(id);

				setVotes(result.skipVotes);
			},
			toastMessages.roomVoteError,
		);
	}

	function handleRate(value) {
		if (!value || value < 1 || value > 5) return;

		runAction(
			"rate",
			async () => {
				setRated(await rateHost(id, value));
			},
			toastMessages.roomRateError,
		);
	}

	function handleKick(targetUserId, username) {
		setConfirm({
			title: `¿Sacar a ${username} de la sala?`,
			description:
				"Va a salir de la sala y dejará de escuchar con el resto.",
			actionLabel: "Sacar",
			destructive: true,
			onConfirm: () =>
				runAction(
					`kick:${targetUserId}`,
					async () => {
						await kickMember(id, targetUserId);

						setRoom((current) =>
							current
								? {
										...current,
										members: current.members.filter(
											(m) => m.userId !== targetUserId,
										),
										membersCount: current.members.length - 1,
									}
								: current,
						);
						toastMessages.roomMemberKicked(username);
					},
					toastMessages.roomKickError,
				),
		});
		setConfirmOpen(true);
	}

	function handlePlaySong(songId) {
		if (!isHost) return;

		runAction(
			"play-song",
			async () => {
				const next = await controlPlayback(id, "play-song", songId);
				syncPlayback(next);
			},
			toastMessages.roomPlaySongError,
		);
	}

	if (loading) {
		return (
			<section className="px-6 py-16 text-center md:px-10">
				<h1 className="sr-only">Sala</h1>
				<p className="text-muted-foreground TextRegluar">Cargando la sala…</p>
			</section>
		);
	}

	if (loadFailed || !room) {
		return (
			<section className="px-6 py-16 text-center md:px-10">
				<h1 className="text-foreground Header4">Sala no disponible</h1>
				<Link
					to="/salas"
					className="mt-6 inline-block rounded px-4 py-2 Volume Button hover:brightness-110"
				>
					Volver a las salas
				</Link>
			</section>
		);
	}

	const nonHostCount = room.members.filter(
		(member) => member.role !== "host",
	).length;
	const required =
		votes.required > 0 ? votes.required : Math.floor(nonHostCount / 2) + 1;

	return (
		<section className="px-6 py-4 md:px-10">
			<div className="grid grid-cols-1 items-start gap-x-8 gap-y-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
				<RoomHeader
					room={room}
					host={host}
					isHost={isHost}
					busy={Boolean(pending)}
					onCloseRoom={handleCloseRoom}
					onLeave={handleLeave}
				/>

				<RoomPlayer
					isHost={isHost}
					playing={playing}
					canPlay={canPlay}
					hasSong={hasSong}
					isBlocked={isBlocked}
					onResume={resume}
					onControl={(action) =>
						runAction(
							action,
							async () => {
								const next = await controlPlayback(id, action);
								syncPlayback(next);
							},
							toastMessages.roomControlError,
						)
					}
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
				/>
			</div>

			<AlertDialog
				open={confirmOpen}
				onOpenChange={setConfirmOpen}
			>
				<AlertDialogContent size="sm">
					<AlertDialogHeader>
						<AlertDialogTitle>
							{confirm?.title ?? "Confirmar acción"}
						</AlertDialogTitle>
						<AlertDialogDescription>
							{confirm?.description ?? ""}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel size="lg" className="h-10 px-4">
							Cancelar
						</AlertDialogCancel>
						<AlertDialogAction
							size="lg"
							className={`h-10 px-4 text-(--ds-lighter) ${
								confirm?.destructive
									? "bg-(--ds-salmon) hover:bg-(--ds-salmon)/80"
									: "bg-(--ds-fucsia) hover:bg-(--ds-fucsia)/80"
							}`}
							onClick={() => {
								const action = confirm?.onConfirm;

								setConfirmOpen(false);
								action?.();
							}}
						>
							{confirm?.actionLabel ?? "Confirmar"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>

			<AlertDialog
				open={Boolean(forcedExit)}
				onOpenChange={(open) => {
					if (!open) goToRooms();
				}}
			>
				<AlertDialogContent size="sm">
					<AlertDialogHeader>
						<AlertDialogTitle>
							{forcedExit?.title ?? "Sala no disponible"}
						</AlertDialogTitle>
						<AlertDialogDescription>
							{forcedExit?.message ?? "Volvé al listado para continuar."}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogAction
							size="lg"
							className="h-10 px-4 bg-(--ds-fucsia) text-(--ds-lighter) hover:bg-(--ds-fucsia)/80"
							onClick={goToRooms}
						>
							Ir a Salas
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</section>
	);
}