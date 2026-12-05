import { useEffect, useMemo, useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { toastMessages } from "@/lib/toastMessages.js";
import { useSongSearch } from '@synthos/shared';
import { useRecommendationContext } from '@synthos/shared';
import closeIcon from '@synthos/shared/assets/icons/close.svg';
import SongSearchStep from './SongSearchStep.jsx';

const MAX_TEXT = 280;
const TEXT_PLACEHOLDER = "Te va a encantar esta canción";

/**
 * Diálogo "Recomendar canción".
 *
 * Menú flotante en dos pasos: primero se busca la canción y luego se escribe el
 * mensaje. El contenido vive en `RecommendSongForm`, dentro del diálogo, así que
 * al cerrarlo se descarta la búsqueda y el borrador, y al volver a abrirlo se
 * parte de cero.
 *
 * @param {object} props
 * @param {boolean} props.open
 * @param {(open: boolean) => void} props.onOpenChange
 * @param {(recommendation: object) => void} [props.onSent] Recibe la recomendación creada.
 */
export default function RecommendSongModal({ open, onOpenChange, onSent }) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				showCloseButton={false}
				className="SurfaceLight top-[15%] max-h-[calc(85dvh-1rem)] translate-y-0 gap-0 overflow-y-auto rounded-3xl border border-(--ds-volume) p-8 text-(--ds-lighter) sm:max-w-128"
			>
				<RecommendSongForm
					onClose={() => onOpenChange(false)}
					onSent={onSent}
				/>
			</DialogContent>
		</Dialog>
	);
}

function RecommendSongForm({ onClose, onSent }) {
	const [query, setQuery] = useState("");
	const [selectedSong, setSelectedSong] = useState(null);
	const [text, setText] = useState("");

	const {
		items,
		loading: loadingSongs,
		error: searchError,
		retry: retrySearch,
	} = useSongSearch(query);
	const { send, submitting, sendError, reset } = useRecommendationContext();

	useEffect(() => {
		if (sendError) toastMessages.recSongError(sendError);
	}, [sendError]);

	useEffect(() => {
		reset();
	}, [selectedSong, text, reset]);

	const canSubmit = useMemo(
		() => !!selectedSong && text.trim().length > 0 && !submitting,
		[selectedSong, text, submitting],
	);

	const handleSubmit = async () => {
		if (!canSubmit) return;

		const result = await send({
			songId: selectedSong.id,
			text: text.trim(),
		});

		if (result.ok) {
			onSent?.(result.data);
			onClose?.();
		}
	};

	const handleClear = () => {
		setSelectedSong(null);
		setText("");
		setQuery("");
		reset();
	};

	return (
		<>
			<DialogHeader className="relative gap-0 pr-10 text-left">
				<DialogTitle className="Header3">Recomendar canción</DialogTitle>
				<DialogDescription className="sr-only">
					Busca una canción y escribe un mensaje para recomendarla.
				</DialogDescription>

				<button
					type="button"
					onClick={onClose}
					aria-label="Cerrar"
					className="absolute top-1/2 right-0 -translate-y-1/2 cursor-pointer rounded p-1 hover:brightness-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
				>
					<img src={closeIcon} alt="" aria-hidden="true" className="size-6" />
				</button>
			</DialogHeader>

			{!selectedSong ? (
				<SongSearchStep
					query={query}
					onQueryChange={setQuery}
					items={items}
					loading={loadingSongs}
					error={searchError}
					onRetry={retrySearch}
					onPick={setSelectedSong}
				/>
			) : (
				<div className="mt-6">
					<div className="flex items-center gap-4 rounded-2xl bg-(--ds-volume) p-3">
						{selectedSong.coverUrl ? (
							<img
								src={selectedSong.coverUrl}
								alt=""
								className="size-14 shrink-0 rounded-lg object-cover"
							/>
						) : (
							<div
								aria-hidden="true"
								className="size-14 shrink-0 rounded-lg bg-(--ds-shadow)"
							/>
						)}
						<div className="min-w-0 flex-1">
							<p className="TextRegluar truncate">{selectedSong.title}</p>
							<p className="TextMedium truncate text-muted-foreground">
								{selectedSong.artist}
							</p>
						</div>
						<button
							type="button"
							onClick={() => setSelectedSong(null)}
							disabled={submitting}
							className="TextMedium shrink-0 cursor-pointer rounded px-2 py-1 text-accent font-bold tracking-wide hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
						>
							Cambiar
						</button>
					</div>

					<label
						htmlFor="rec-text"
						className="TextMedium mt-4 block px-1 text-muted-foreground"
					>
						Tu mensaje
					</label>
					<textarea
						id="rec-text"
						value={text}
						maxLength={MAX_TEXT}
						rows={4}
						placeholder={TEXT_PLACEHOLDER}
						onChange={(e) => setText(e.target.value)}
						className="TextRegluar mt-1 w-full resize-none rounded bg-(--ds-volume) px-4 py-2 outline-none focus-visible:ring-1 focus-visible:ring-ring"
					/>
					<div className="TextMedium mt-1 px-1 text-right text-muted-foreground font-bold">
						{text.length}<span className="text-accent"> / </span>{MAX_TEXT}
					</div>

					<footer className="mt-4 flex justify-end gap-3">
						<button
							type="button"
							onClick={handleClear}
							disabled={submitting}
							className="Volume Button h-10 cursor-pointer rounded-full px-6 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
						>
							Limpiar
						</button>
						<button
							type="button"
							onClick={handleSubmit}
							disabled={!canSubmit}
							className="Fucsia Button h-10 cursor-pointer rounded-full px-6 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:brightness-100"
						>
							{submitting ? "Enviando…" : "Enviar recomendación"}
						</button>
					</footer>
				</div>
			)}
		</>
	);
}