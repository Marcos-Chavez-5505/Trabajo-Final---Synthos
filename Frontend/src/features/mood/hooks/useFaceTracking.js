import { useEffect, useState } from "react";
import { detectFaceBox } from "@/features/mood/lib/moodDetection.js";

/** Pausa entre detecciones: ~8 por segundo alcanza para seguir la cara. */
const TRACK_INTERVAL_MS = 120;

/** Tamaño de entrada del detector en vivo: más chico que el del análisis. */
const TRACK_INPUT_SIZE = 224;

/** Frames seguidos sin cara antes de darla por perdida (evita parpadeos). */
const MISSES_BEFORE_LOST = 3;

/**
 * Pasa el box de píxeles del video a píxeles del elemento renderizado. El
 * video usa `object-cover`: se escala hasta cubrir el cuadro y se recorta lo
 * que sobra, centrado.
 */
function toRenderedBox(box, video) {
	const { videoWidth, videoHeight, clientWidth, clientHeight } = video;

	if (!videoWidth || !videoHeight) return null;

	const scale = Math.max(clientWidth / videoWidth, clientHeight / videoHeight);
	const offsetX = (clientWidth - videoWidth * scale) / 2;
	const offsetY = (clientHeight - videoHeight * scale) / 2;

	return {
		left: box.x * scale + offsetX,
		top: box.y * scale + offsetY,
		width: box.width * scale,
		height: box.height * scale,
	};
}

/**
 * Sigue la cara en el video mientras `enabled` sea true.
 *
 * Cada detección arranca recién cuando terminó la anterior, para no encolar
 * trabajo si el dispositivo es lento. Al pausar (por ejemplo, durante el
 * análisis) se conserva el último recuadro; al apagar la cámara, el llamador
 * pasa `active = false` y se limpia.
 *
 * @param {import('react').RefObject<HTMLVideoElement>} videoRef
 * @param {{ active: boolean, enabled: boolean }} options `active`: la cámara
 *   está encendida. `enabled`: se puede detectar ahora.
 * @returns {{ box: {left:number, top:number, width:number, height:number}|null,
 *   faceVisible: boolean|null }} `faceVisible` es `null` hasta la primera
 *   detección.
 */
export default function useFaceTracking(videoRef, { active, enabled }) {
	const [tracking, setTracking] = useState({ box: null, faceVisible: null });

	// Al apagar la cámara se descarta el último recuadro. Se ajusta durante el
	// render (patrón de React para estado derivado de props) en vez de un efecto.
	const [wasActive, setWasActive] = useState(active);
	if (wasActive !== active) {
		setWasActive(active);
		if (!active) setTracking({ box: null, faceVisible: null });
	}

	useEffect(() => {
		if (!active || !enabled) return undefined;

		let cancelled = false;
		let timer = null;
		let misses = 0;

		async function tick() {
			const video = videoRef.current;

			if (video && video.readyState >= 2) {
				try {
					const box = await detectFaceBox(video, TRACK_INPUT_SIZE);

					if (cancelled) return;

					if (box) {
						misses = 0;
						setTracking({ box: toRenderedBox(box, video), faceVisible: true });
					} else {
						misses += 1;
						if (misses >= MISSES_BEFORE_LOST) {
							setTracking({ box: null, faceVisible: false });
						}
					}
				} catch {
					// Un frame fallido no corta el seguimiento: se reintenta.
				}
			}

			if (!cancelled) timer = setTimeout(tick, TRACK_INTERVAL_MS);
		}

		tick();

		return () => {
			cancelled = true;
			clearTimeout(timer);
		};
	}, [active, enabled, videoRef]);

	return tracking;
}
