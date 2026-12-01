import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import Avatar from "@/components/ui/Avatar.jsx";
import {
	Pagination,
	PaginationContent,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	PaginationPrevious,
} from "@/components/ui/pagination";
import { toastMessages } from "@/lib/toastMessages.js";
import { usePlayer } from '@synthos/shared';
import { useRecommendationContext } from '@synthos/shared';
import playIcon from '@synthos/shared/assets/icons/play.svg';
import pauseIcon from '@synthos/shared/assets/icons/pause.svg';

export default function RecommendationSection({ emptyMessage }) {
	const {
		items,
		loading,
		error,
		retry,
		page,
		totalPages,
		pageRange,
		setPage,
	} = useRecommendationContext();
	const { song: currentSong, isPlaying, playSongs, togglePlay } = usePlayer();
	const sectionRef = useRef(null);

	useEffect(() => {
		if (error) toastMessages.recommendationsLoadError(error);
	}, [error]);

	const goToPage = (next) => {
		if (next < 1 || next > totalPages || next === page) return;
		setPage(next);
		sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
	};

	// Solo el primer fetch muestra el esqueleto. Al cambiar de página se
	// conservan las tarjetas anteriores para que la sección no cambie de alto.
	if (loading && items.length === 0) {
		return (
			<div className="mt-6 space-y-3">
				{[0, 1, 2].map((i) => (
					<div
						key={i}
						className="animate-pulse rounded-3xl border border-(--ds-volume) p-6"
						aria-hidden="true"
					>
						<div className="flex items-center gap-4">
							<div className="size-16 rounded-full bg-(--ds-volume)" />
							<div className="h-4 w-1/4 rounded bg-(--ds-volume)" />
						</div>
						<div className="mt-5 h-4 w-2/3 rounded bg-(--ds-volume)" />
					</div>
				))}
				<p className="sr-only">Cargando recomendaciones…</p>
			</div>
		);
	}

	if (error) {
		return (
			<div className="SurfaceLight CardRadius mt-6 p-4">
				<p className="TextRegluar text-muted-foreground">
					Todavía no hay recomendaciones por acá.
				</p>
				<button
					type="button"
					onClick={retry}
					className="TextRegluar Volume mt-3 rounded px-4 py-2"
				>
					Reintentar
				</button>
			</div>
		);
	}

	if (items.length === 0) {
		return (
			<p className="TextRegluar text-muted-foreground mt-6">
				{emptyMessage ?? "Todavía no hay recomendaciones por acá."}
			</p>
		);
	}

	// Los ids del backend son number y los del storage string, así que comparar
	// con String() evita el falso negativo que ya cubre `sameSong` en el player.
	const isCurrent = (songId) => String(currentSong?.id) === String(songId);

	const handlePlay = (rec) => {
		const song = rec.song;

		// Si ya es la que suena, es toggle: pausar/reanudar sin recargar la cola.
		if (isCurrent(song.id)) {
			togglePlay();
			return;
		}

		// Canción suelta recomendada por alguien: el origen es esa recomendación.
		// No toca la sincronización de playlists ni favoritos.
		playSongs([song], 0, {
			type: "recommendation",
			id: rec.author?.id ?? null,
			label: rec.author?.username ?? null,
		});
	};

	return (
		<>
			<ul ref={sectionRef} className="mt-6 space-y-3">
				{items.map((rec) => {
					const playing = rec.song && isCurrent(rec.song.id) && isPlaying;

					return (
						<li
							key={rec.id}
							className="@container rounded-3xl border border-(--ds-volume) p-6"
						>
							{/* Autor + canción: en columna si es angosto, en fila si entra */}
							<div className="flex flex-col gap-4 @min-[32rem]:flex-row @min-[32rem]:items-center">
								<Link
									to={`/profile/${rec.author?.id}`}
									className="flex min-w-0 shrink-0 items-center gap-4 hover:opacity-80 @min-[32rem]:max-w-2/5"
								>
									<Avatar
										src={rec.author?.avatarUrl}
										name={rec.author?.username}
										className="size-16 shrink-0"
									/>
									<div className="min-w-0">
										<p className="Header4 truncate">
											{rec.author?.username ?? "Alguien"}
										</p>
										<p className="TextMedium text-muted-foreground">
											{formatDate(rec.date)}
										</p>
									</div>
								</Link>

								{rec.song && (
									<div className="SurfaceLight flex min-w-0 flex-1 items-center gap-4 rounded-2xl p-3 @min-[32rem]:min-w-56">
										{rec.song.coverUrl ? (
											<img
												src={rec.song.coverUrl}
												alt=""
												className="size-14 shrink-0 rounded-lg object-cover"
											/>
										) : (
											<div
												aria-hidden="true"
												className="size-14 shrink-0 rounded-lg bg-(--ds-volume)"
											/>
										)}

										<div className="min-w-0 flex-1">
											<p className="TextRegluar truncate">{rec.song.title}</p>
											<p className="TextMedium truncate text-muted-foreground">
												{rec.song.artist}
											</p>
										</div>

										<button
											type="button"
											onClick={() => handlePlay(rec)}
											aria-label={
												playing
													? `Pausar ${rec.song.title}`
													: `Reproducir ${rec.song.title}`
											}
											className="Salmon flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full text-(--ds-lighter) hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
										>
											<img
												src={playing ? pauseIcon : playIcon}
												alt=""
												aria-hidden="true"
												className="h-5 w-5"
											/>
										</button>
									</div>
								)}
							</div>

							<p className="TextLarge mt-5 wrap-break-word">{rec.text}</p>
						</li>
					);
				})}
			</ul>

			{totalPages > 1 && (
				<Pagination className="mt-10">
					<PaginationContent>
						<PaginationItem>
							<PaginationPrevious
								render={
									<span
										role="button"
										tabIndex={0}
										onClick={() => goToPage(page - 1)}
									/>
								}
								aria-disabled={page <= 1}
								className={
									page <= 1 ? "pointer-events-none opacity-50" : undefined
								}
							/>
						</PaginationItem>

						{pageRange.map((entry, index) =>
							entry === null ? (
								<PaginationItem key={`gap-${index}`}>
									<PaginationEllipsis />
								</PaginationItem>
							) : (
								<PaginationItem key={entry}>
									<PaginationLink
										isActive={entry === page}
										render={
											<span
												role="button"
												tabIndex={0}
												onClick={() => goToPage(entry)}
											/>
										}
									>
										{entry}
									</PaginationLink>
								</PaginationItem>
							),
						)}

						<PaginationItem>
							<PaginationNext
								render={
									<span
										role="button"
										tabIndex={0}
										onClick={() => goToPage(page + 1)}
									/>
								}
								aria-disabled={page >= totalPages}
								className={
									page >= totalPages
										? "pointer-events-none opacity-50"
										: undefined
								}
							/>
						</PaginationItem>
					</PaginationContent>
				</Pagination>
			)}
		</>
	);
}

function formatDate(value) {
	if (!value) return "";
	const d = new Date(value);
	if (Number.isNaN(d.getTime())) return "";
	return d.toLocaleDateString("es-AR", {
		day: "2-digit",
		month: "short",
		year: "numeric",
	});
}