import { useEffect, useRef } from "react";
import { toastMessages } from "@/lib/toastMessages.js";
import closeIcon from '@synthos/shared/assets/icons/close.svg';
import searchIcon from '@synthos/shared/assets/icons/search.svg';

export default function SongSearchStep({
	query,
	onQueryChange,
	items,
	loading,
	error,
	onPick,
}) {
	const inputRef = useRef(null);
	const hasQuery = query.trim().length > 0;
	const showList = !error && items.length > 0;

	useEffect(() => {
		if (error) toastMessages.songSearchError(error);
	}, [error]);

	function clearQuery() {
		onQueryChange("");
		inputRef.current?.focus();
	}

	return (
		<div className="mt-6">
			<div className="relative">
				<img
					src={searchIcon}
					alt=""
					aria-hidden="true"
					className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 opacity-70"
				/>
				<input
					ref={inputRef}
					autoFocus
					type="text"
					aria-label="Buscar canción o artista"
					placeholder="Buscar canción o artista…"
					value={query}
					onChange={(e) => onQueryChange(e.target.value)}
					className={`TextRegluar Placeholder h-10 w-full rounded-full bg-(--ds-shadow) pl-12 outline-none focus-visible:ring-1 focus-visible:ring-ring ${
						query ? "pr-16" : "pr-10"
					}`}
				/>

				{loading && (
					<span
						role="status"
						aria-label="Buscando canciones"
						className="pointer-events-none absolute top-1/2 right-11 -translate-y-1/2 text-muted-foreground"
					>
						<span className="block size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
					</span>
				)}

				{query && (
					<button
						type="button"
						onClick={clearQuery}
						aria-label="Borrar búsqueda"
						className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-full p-1 opacity-70 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
					>
						<img src={closeIcon} alt="" aria-hidden="true" className="size-4" />
					</button>
				)}
			</div>

			{/* Alto fijo: el diálogo no cambia de tamaño entre resultados y mensajes */}
			<div className="mt-3">
				{showList ? (
					<ul className="ArrowScroll h-64 overflow-y-auto pr-2">
						{items.map((song) => (
							<li key={song.id}>
								<button
									type="button"
									onClick={() => onPick(song)}
									className="flex w-full cursor-pointer items-center gap-3 rounded px-4 py-1.5 text-left hover:bg-(--ds-volume) focus-visible:bg-(--ds-volume) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
								>
									{song.coverUrl ? (
										<img
											src={song.coverUrl}
											alt=""
											className="size-10 shrink-0 rounded-lg object-cover"
										/>
									) : (
										<div
											aria-hidden="true"
											className="size-10 shrink-0 rounded-lg bg-(--ds-volume)"
										/>
									)}
									<span className="min-w-0 flex-1">
										<span className="TextRegluar block truncate font-medium">
											{song.title}
										</span>
										<span className="TextMedium block truncate text-muted-foreground">
											{song.artist}
										</span>
									</span>
								</button>
							</li>
						))}
					</ul>
				) : (
					<div className="TextMedium flex h-64 flex-col items-center justify-center gap-2 px-6 text-center text-muted-foreground">
						{loading ? (
							<span>Buscando…</span>
						) : error ? (
							<>
								<span>No hay canciones por ahora.</span>
								<button
									type="button"
									onClick={() => window.location.reload()}
									className="TextRegluar Volume cursor-pointer rounded px-4 py-2 text-foreground hover:brightness-110"
								>
									Reintentar
								</button>
							</>
						) : hasQuery ? (
							<span>Sin resultados para “{query}”.</span>
						) : (
							<span>Escribí para buscar una canción.</span>
						)}
					</div>
				)}
			</div>
		</div>
	);
}