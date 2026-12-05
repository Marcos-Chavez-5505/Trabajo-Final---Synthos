
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import cameraAiIcon from "@synthos/shared/assets/icons/camera_ai.svg";
import closeIcon from "@synthos/shared/assets/icons/close.svg";
import lockIcon from "@synthos/shared/assets/icons/lock.svg";
import { useMoodSongs } from "@synthos/shared";
import { toastMessages } from "@/lib/toastMessages.js";
import MaskIcon from "@/components/ui/MaskIcon.jsx";
import MoodPicker from "@/features/mood/components/MoodPicker.jsx";
import MoodResults from "@/features/mood/components/MoodResults.jsx";
import useFaceTracking from "@/features/mood/hooks/useFaceTracking.js";
import {
	detectMood,
	prepareDetector,
} from "@/features/mood/lib/moodDetection.js";

// Halo de fondo por estado de ánimo, armado solo con tokens del design system.
const glow = (main, accent) =>
	`radial-gradient(circle at 50% 30%, color-mix(in srgb, var(${main}) 55%, transparent) 0%, transparent 65%), radial-gradient(circle at 80% 10%, color-mix(in srgb, var(${accent}) 40%, transparent) 0%, transparent 55%)`;

const MOOD_BACKGROUNDS = {
	happy: glow("--ds-yellow", "--ds-fucsia"),
	sad: glow("--ds-wall", "--ds-plaster"),
	angry: glow("--ds-red", "--ds-salmon"),
	neutral: glow("--ds-shadow", "--ds-volume"),
};

// Igual que `.HeaderGlow`: el halo sube por detrás del topbar y el breadcrumb,
// y el desvanecido superior evita que se note dónde arranca.
const GLOW_MASK =
	"linear-gradient(to bottom, transparent 0%, var(--ds-lighter) 18%, var(--ds-lighter) 100%)";

export default function MoodPage() {
	const videoRef = useRef(null);
	const streamRef = useRef(null);

	const [cameraState, setCameraState] = useState("idle");
	const [cameraError, setCameraError] = useState(null);
	const [detectorReady, setDetectorReady] = useState(false);
	const [detectorChecked, setDetectorChecked] = useState(false);
	const [analyzing, setAnalyzing] = useState(false);
	const [notice, setNotice] = useState(null);
	const [scannedMood, setScannedMood] = useState(null);
	const [hasScanned, setHasScanned] = useState(false);
	const pendingScrollRef = useRef(false);
	const pageEndRef = useRef(null);

	const reduce = useReducedMotion() ?? false;

	const { mood, songs, songsError, loadSongs } = useMoodSongs();

	useEffect(() => {
		if (songsError) toastMessages.moodSongsError(songsError);
	}, [songsError]);

	useEffect(() => {
		return () => {
			setScannedMood(null);
		};
	}, []);

	const stopCamera = useCallback(() => {
		streamRef.current?.getTracks().forEach((track) => track.stop());
		streamRef.current = null;
		setCameraState("idle");
	}, []);

	useEffect(() => stopCamera, [stopCamera]);

	// Tras un escaneo exitoso, bajar hasta el final de la página. Se espera a que
	// lleguen las canciones (o el error): antes de eso la página todavía no
	// tiene su alto final y el scroll se quedaría corto.
	useEffect(() => {
		if (!pendingScrollRef.current) return;
		if (songs === null && !songsError) return;

		pendingScrollRef.current = false;
		pageEndRef.current?.scrollIntoView({
			behavior: reduce ? "auto" : "smooth",
			block: "end",
		});
	}, [songs, songsError, reduce]);

	useEffect(() => {
		let active = true;

		prepareDetector().then((ready) => {
			if (!active) return;
			setDetectorReady(ready);
			setDetectorChecked(true);
		});

		return () => {
			active = false;
		};
	}, []);

	const handlePick = useCallback(
		(nextMood) => {
			stopCamera();
			setNotice(null);
			setScannedMood(nextMood);
			loadSongs(nextMood);
		},
		[loadSongs, stopCamera],
	);

	async function startCamera() {
		setCameraError(null);
		setNotice(null);
		setCameraState("starting");

		if (!navigator.mediaDevices?.getUserMedia) {
			setCameraState("error");
			setCameraError("Cámara no compatible");
			return;
		}

		try {
			const stream = await navigator.mediaDevices.getUserMedia({
				video: { facingMode: "user", width: { ideal: 640 } },
				audio: false,
			});

			streamRef.current = stream;
			setCameraState("on");

			if (videoRef.current) {
				videoRef.current.srcObject = stream;
				await videoRef.current.play();
			}
		} catch (cause) {
			setCameraState("error");
			setCameraError(
				cause?.name === "NotAllowedError"
					? "Sin permiso de cámara"
					: "No encontramos una cámara",
			);
		}
	}

	async function analyze() {
		if (!videoRef.current || !detectorReady) return;

		setAnalyzing(true);
		setNotice(null);

		try {
			await new Promise((resolve) => {
				requestAnimationFrame(() => {
					requestAnimationFrame(resolve);
				});
			});

			const result = await detectMood(videoRef.current);

			if (!result.hasFace) {
				setNotice("No te vemos, mira a la cámara");
				return;
			}

			setHasScanned(true);
			pendingScrollRef.current = true;
			handlePick(result.mood);
		} catch {
			setNotice("No pudimos analizar, intenta de nuevo");
		} finally {
			setAnalyzing(false);
		}
	}

	// Sin detector la cámara no sirve: las caras son la única forma de elegir.
	const detectorUnavailable = detectorChecked && !detectorReady;
	const cameraUnavailable = cameraState === "error" || detectorUnavailable;
	const showSuggestions = hasScanned || cameraUnavailable;
	const cameraOn = cameraState === "on";
	const canStart = !cameraOn && cameraState !== "starting" && !detectorUnavailable;

	// Recuadro en vivo. Se pausa durante el análisis para no competir con él
	// por el detector; mientras tanto queda fijo el último recuadro.
	const { box: faceBox, faceVisible } = useFaceTracking(videoRef, {
		active: cameraOn,
		enabled: detectorReady && !analyzing,
	});

	// Un solo mensaje de estado, siempre dentro del cuadro.
	let status = null;

	if (cameraState === "starting") {
		status = "Encendiendo…";
	} else if (detectorUnavailable) {
		status = "Elige cómo te sientes abajo";
	} else if (cameraError) {
		status = cameraError;
	} else if (cameraOn && analyzing) {
		status = null;
	} else if (cameraOn && faceVisible === false) {
		status = "No te vemos, mira a la cámara";
	} else if (cameraOn && notice) {
		status = notice;
	} else if (cameraOn && faceVisible) {
		status = "Toca el botón para analizar";
	} else if (cameraOn) {
		status = "Encuadra tu rostro";
	} else {
		status = hasScanned ? "Toca para escanear otra vez" : "Toca para empezar";
	}

	return (
		<div className="relative isolate min-h-dvh p-6 md:p-10">
			<AnimatePresence>
				{scannedMood && (
					<motion.div
						key={scannedMood}
						aria-hidden="true"
						className="pointer-events-none absolute inset-x-0 -top-32 bottom-0 -z-10"
						style={{
							backgroundImage: MOOD_BACKGROUNDS[scannedMood],
							maskImage: GLOW_MASK,
							WebkitMaskImage: GLOW_MASK,
						}}
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={
							reduce
								? { duration: 0 }
								: { duration: 0.9, ease: [0.22, 1, 0.36, 1] }
						}
					/>
				)}
			</AnimatePresence>

			<style>{`
				@keyframes mood-camera-scan {
					from {
						transform: translateY(-100%);
					}
					to {
						transform: translateY(300%);
					}
				}

				.mood-camera-scan {
					position: absolute;
					inset-inline: 0;
					top: 0;
					height: 33.333%;
					pointer-events: none;
					z-index: 10;
					will-change: transform;
					background: linear-gradient(
						180deg,
						transparent 46%,
						color-mix(in srgb, var(--ds-fucsia) 20%, transparent) 48%,
						color-mix(in srgb, var(--ds-fucsia) 80%, transparent) 49%,
						var(--ds-lighter) 50%,
						color-mix(in srgb, var(--ds-fucsia) 80%, transparent) 51%,
						color-mix(in srgb, var(--ds-fucsia) 20%, transparent) 52%,
						transparent 54%
					);
					filter: blur(1px) drop-shadow(0 0 6px var(--ds-fucsia));
					animation: mood-camera-scan 1.5s linear infinite;
				}
			`}</style>

			<div className="relative">
				<h1 className="Header3 text-center">¿Cómo te sientes?</h1>

				<section className="mx-auto mt-6 flex w-full max-w-md flex-col items-center">
					<div className="Volume relative aspect-square w-full overflow-hidden rounded-3xl border border-(--ds-shadow)">
						<video
							ref={videoRef}
							playsInline
							muted
							className={`h-full w-full object-cover ${cameraOn ? "" : "invisible"}`}
						/>

						{!cameraOn && (
							<button
								type="button"
								onClick={startCamera}
								disabled={!canStart}
								aria-label={hasScanned ? "Escanear otra vez" : "Activar cámara"}
								className="absolute inset-0 flex items-center justify-center text-(--ds-plaster) transition-colors enabled:cursor-pointer enabled:hover:text-(--ds-light) focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring disabled:opacity-60"
							>
								<MaskIcon
									src={cameraAiIcon}
									className="size-20"
								/>
							</button>
						)}

						{canStart && !reduce && (
							<motion.span
								aria-hidden="true"
								className="pointer-events-none absolute inset-0 rounded-3xl border-2 border-accent"
								animate={{ opacity: [0.15, 0.7, 0.15] }}
								transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
							/>
						)}

						<AnimatePresence>
							{cameraOn && faceBox && (
								<motion.div
									key="face-box"
									aria-hidden="true"
									className="pointer-events-none absolute left-0 top-0 z-10 rounded-2xl border-2 border-accent"
									initial={{ opacity: 0, ...faceBox }}
									animate={{ opacity: 1, ...faceBox }}
									exit={{ opacity: 0 }}
									transition={
										reduce
											? { duration: 0 }
											: { duration: 0.15, ease: "linear" }
									}
								/>
							)}
						</AnimatePresence>

						{analyzing && <div className="mood-camera-scan" />}

						{cameraOn && (
							<>
								<button
									type="button"
									onClick={stopCamera}
									aria-label="Apagar cámara"
									className="absolute right-3 top-3 z-20 flex size-9 items-center justify-center rounded-full bg-(--ds-scrim-dark) hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
								>
									<img src={closeIcon} alt="" aria-hidden="true" className="size-5" />
								</button>

								<button
									type="button"
									onClick={analyze}
									disabled={analyzing || !detectorReady}
									aria-label={detectorReady ? "Analizar mi estado" : "Preparando detector"}
									className="absolute bottom-5 left-1/2 z-20 flex size-16 -translate-x-1/2 items-center justify-center rounded-full border-4 border-(--ds-lighter) bg-(--ds-scrim-dark) transition enabled:cursor-pointer enabled:hover:brightness-125 enabled:active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
								>
									<span
										aria-hidden="true"
										className={`Fucsia size-11 rounded-full transition-opacity ${
											analyzing || !detectorReady ? "opacity-40" : ""
										}`}
									/>
									{!detectorReady && (
										<span
											aria-hidden="true"
											className="absolute -inset-1 animate-spin rounded-full border-4 border-accent border-t-transparent"
										/>
									)}
								</button>
							</>
						)}

						<AnimatePresence mode="wait">
							{status && (
								<motion.span
									key={status}
									role="status"
									initial={{ opacity: 0, y: -6 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0, y: -6 }}
									transition={{ duration: reduce ? 0 : 0.2 }}
									className={`Volume TextMedium pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1 text-(--ds-light) ${
										cameraOn ? "top-4" : "bottom-6"
									}`}
								>
									{status}
								</motion.span>
							)}
						</AnimatePresence>
					</div>

					<p className="TextMedium mt-3 flex items-center gap-1.5 text-(--ds-light-muted)">
						<MaskIcon src={lockIcon} className="size-3.5" />
						Se analiza en tu dispositivo
					</p>
				</section>

				{showSuggestions && (
					<MoodPicker
						onPick={handlePick}
						selectedMood={scannedMood}
						title=""
					/>
				)}

				{songsError && (
					<div className="mt-8 flex justify-center">
						<button
							type="button"
							onClick={() => loadSongs(mood)}
							className="TextRegluar Volume rounded px-4 py-2 hover:brightness-110"
						>
							No hay canciones · Reintentar
						</button>
					</div>
				)}

				{songs !== null && !songsError && (
					<MoodResults key={mood} mood={mood} songs={songs} />
				)}
			</div>

			{/* Marca del final de la página: destino del scroll tras escanear. */}
			<div ref={pageEndRef} aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px" />
		</div>
	);
}
