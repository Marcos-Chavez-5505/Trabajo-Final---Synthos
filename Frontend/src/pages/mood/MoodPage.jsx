
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import cameraIcon from "@synthos/shared/assets/icons/microphone.svg";
import { mapApiError, useMoodSongs } from "@synthos/shared";
import { toastMessages } from "@/lib/toastMessages.js";
import { MOODS, MOOD_LABELS } from "@/features/mood/lib/moodDetection.js";
import MoodPicker from "@/features/mood/components/MoodPicker.jsx";
import MoodResults from "@/features/mood/components/MoodResults.jsx";
import {
	detectMood,
	prepareDetector,
} from "@/features/mood/lib/moodDetection.js";

const MOOD_BACKGROUNDS = {
	happy: {
		css:
			"radial-gradient(circle at 50% 45%, rgba(255,193,7,0.9) 0%, rgba(255,193,7,0.4) 35%, rgba(255,193,7,0) 70%), radial-gradient(circle at 70% 25%, rgba(255,138,61,0.6) 0%, rgba(255,138,61,0) 60%)",
		glow: "#ffc107",
	},
	sad: {
		css:
			"radial-gradient(circle at 50% 45%, rgba(59,111,214,0.8) 0%, rgba(59,111,214,0.35) 40%, rgba(59,111,214,0) 75%), radial-gradient(circle at 30% 30%, rgba(124,92,255,0.5) 0%, rgba(124,92,255,0) 60%)",
		glow: "#3b6fd6",
	},
	angry: {
		css:
			"radial-gradient(circle at 50% 45%, rgba(213,22,57,0.9) 0%, rgba(213,22,57,0.4) 40%, rgba(213,22,57,0) 75%), radial-gradient(circle at 70% 30%, rgba(255,92,26,0.6) 0%, rgba(255,92,26,0) 60%)",
		glow: "#d51639",
	},
	neutral: {
		css:
			"radial-gradient(circle at 50% 45%, rgba(90,74,107,0.85) 0%, rgba(90,74,107,0.35) 45%, rgba(90,74,107,0) 80%), radial-gradient(circle at 30% 30%, rgba(55,48,56,0.6) 0%, rgba(55,48,56,0) 60%)",
		glow: "#5a4a6b",
	},
};

export default function MoodPage() {
	const videoRef = useRef(null);
	const streamRef = useRef(null);

	const [cameraState, setCameraState] = useState("idle");
	const [cameraError, setCameraError] = useState(null);
	const [detectorReady, setDetectorReady] = useState(false);
	const [analyzing, setAnalyzing] = useState(false);
	const [notice, setNotice] = useState(null);
	const [scannedMood, setScannedMood] = useState(null);

	const reduce = useReducedMotion() ?? false;

	const { mood, songs, songsError, loadSongs, setSongs } = useMoodSongs();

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

	useEffect(() => {
		let active = true;

		prepareDetector().then((ready) => {
			if (active) setDetectorReady(ready);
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
			setCameraError("Este navegador no permite usar la cámara.");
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
					? "No diste permiso para usar la cámara. Podés elegir a mano."
					: "No encontramos ninguna cámara en este dispositivo.",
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
				setNotice(
					"No detectamos un rostro. Probá de nuevo mirando a la cámara.",
				);
				return;
			}

			handlePick(result.mood);
		} catch (cause) {
			setNotice(mapApiError(cause, "No pudimos analizar la imagen."));
		} finally {
			setAnalyzing(false);
		}
	}

	const background = scannedMood ? MOOD_BACKGROUNDS[scannedMood] : null;

	return (
		<motion.div
			className="relative min-h-dvh p-6 md:p-10"
			animate={{
				backgroundImage: background ? background.css : "none",
				backgroundColor: background ? "transparent" : "var(--ds-surface)",
			}}
			transition={
				reduce ? { duration: 0 } : { duration: 0.9, ease: [0.22, 1, 0.36, 1] }
			}
		>
			<style>{`
				@keyframes mood-camera-scan {
					from {
						transform: translateX(-100%);
					}
					to {
						transform: translateX(300%);
					}
				}

				.mood-camera-scan {
					position: absolute;
					inset-block: 0;
					left: 0;
					width: 33.333%;
					pointer-events: none;
					z-index: 10;
					will-change: transform;
					background: linear-gradient(
						90deg,
						transparent 46%,
						rgba(255, 20, 147, 0.2) 48%,
						rgba(255, 20, 147, 0.8) 49%,
						#ffffff 50%,
						rgba(255, 20, 147, 0.8) 51%,
						rgba(255, 20, 147, 0.2) 52%,
						transparent 54%
					);
					filter: blur(1px) drop-shadow(0 0 6px rgba(255, 20, 147, 0.9));
					animation: mood-camera-scan 1.5s linear infinite;
				}
			`}</style>

			<h1 className="Header3">Recomendaciones por estado de ánimo</h1>

			<p className="mt-2 max-w-2xl TextRegluar opacity-70">
				Miramos cómo estás con la cámara y elegimos canciones para ese momento.
				La imagen se analiza en tu dispositivo: no se sube a ningún servidor.
			</p>

			<div className="mt-6 grid gap-6 lg:grid-cols-2">
				<div className="SurfaceLight rounded p-4">
					<div className="flex items-center gap-2">
						<img
							src={cameraIcon}
							alt=""
							aria-hidden="true"
							className="h-5 w-5 invert"
						/>
						<p className="TextMedium">Escanear con la cámara</p>
					</div>

					<div className="relative mt-3 aspect-3/2 w-full overflow-hidden rounded Volume">
						<video
							ref={videoRef}
							playsInline
							muted
							className="h-full w-full object-cover"
						/>

						{analyzing && <div className="mood-camera-scan" />}

						{cameraState === "on" ? (
							<div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center pb-3">
								<motion.span
									key={analyzing ? "analyzing" : "ready"}
									initial={{ opacity: 0, y: 6 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ duration: 0.25 }}
									className="TextMedium rounded-full bg-black/55 px-3 py-1 text-(--ds-lighter)"
								>
									{analyzing
										? "Analizando rostro…"
										: "Encuadrá tu rostro"}
								</motion.span>
							</div>
						) : null}
					</div>

					<div className="mt-3 flex flex-wrap gap-2">
						{cameraState !== "on" ? (
							<button
								type="button"
								onClick={startCamera}
								disabled={cameraState === "starting"}
								className="rounded px-4 py-2 Fucsia Button hover:brightness-110 disabled:opacity-50"
							>
								{cameraState === "starting"
									? "Encendiendo cámara…"
									: "Activar cámara"}
							</button>
						) : (
							<>
								<button
									type="button"
									onClick={analyze}
									disabled={analyzing || !detectorReady}
									className="rounded px-4 py-2 Fucsia Button hover:brightness-110 disabled:opacity-50"
								>
									{analyzing
										? "Analizando…"
										: detectorReady
											? "Analizar mi estado"
											: "Descargando detector…"}
								</button>

								<button
									type="button"
									onClick={stopCamera}
									className="rounded px-4 py-2 Volume Button hover:brightness-110"
								>
									Apagar cámara
								</button>
							</>
						)}
					</div>

					{cameraError && (
						<p className="mt-3 Salmon TextMedium">{cameraError}</p>
					)}

					{notice && <p className="mt-3 TextMedium opacity-80">{notice}</p>}

					{!detectorReady && cameraState !== "on" && (
						<p className="mt-3 TextMedium opacity-70">
							El detector todavía no está listo (o no se pudo descargar). Podés
							elegir a mano.
						</p>
					)}
				</div>

				<MoodPicker
					onPick={handlePick}
					selectedMood={scannedMood}
					title="Elegí tu estado de ánimo"
				/>
			</div>

			{songsError && (
				<div className="mt-6">
					<p className="TextRegluar text-muted-foreground">
						No hay canciones para este estado.
					</p>

					<button
						type="button"
						onClick={() => loadSongs(mood)}
						className="TextRegluar Volume mt-3 rounded px-4 py-2"
					>
						Reintentar
					</button>
				</div>
			)}

			{songs !== null && !songsError && (
				<MoodResults mood={mood} songs={songs} onRescan={() => setSongs(null)} />
			)}
		</motion.div>
	);
}
