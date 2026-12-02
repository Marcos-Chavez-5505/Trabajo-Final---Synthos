/**
 * Detección de estado de ánimo en el navegador (TS-20 / F9, decisión D4).
 *
 * **face-api.js 0.22.2 desde CDN, sin dependencia npm.** Se carga bajo demanda:
 * el bundle son ~664 KB y la pantalla de ánimo es una de pocas, así que
 * cargarlo en `index.html` pagaría ese peso en cada visita a la app. Cuando el
 * CDN no responde (sin red, APK sin internet) la promesa se rechaza y la
 * pantalla cae al selector manual: la app nunca queda sin hacer.
 *
 * **Modelo `tiny`:** `tiny_face_detector` + `face_expression_net`. El detector
 * solo localiza el rostro (~190 KB) y la red de expresiones devuelve las 7
 * emociones con su confianza (~310 KB); no se carga el landmarker de 468 puntos
 * porque acá no se necesita geometría.
 *
 * **Privacidad:** los frames se quedan en el dispositivo. No se sube ninguna
 * imagen a ningún servidor, ni ours ni de terceros.
 */

const FACE_API_SRC =
	'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js';

const WEIGHTS_PATH =
	'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@0.22.2/weights';

/** Modelo de detección usado. Ver la nota de arriba sobre por qué el tiny. */
export const currentModel = 'tiny';

/** Estados de ánimo del catálogo: lo único que el backend acepta. */
export const MOODS = ['happy', 'neutral', 'sad', 'angry'];

export const MOOD_LABELS = {
	happy: 'Feliz',
	neutral: 'Neutral',
	sad: 'Triste',
	angry: 'Enojado',
};

/**
 * Las 7 expresiones de face-api reducidas a los 4 estados del catálogo. Lo que
 * no tiene estado propio se reparte por lo que expresa: enojo y asco van a
 * "enojado", sorpresa a "feliz" y miedo a "triste".
 */
const EXPRESSION_TO_MOOD = {
	happy: 'happy',
	surprised: 'happy',
	sad: 'sad',
	fearful: 'sad',
	angry: 'angry',
	disgusted: 'angry',
	neutral: 'neutral',
};

/** Confianza mínima para dar por buena una expresión; si no, `neutral`. */
const CONFIDENCE_THRESHOLD = 0.55;

let scriptPromise = null;
let modelsPromise = null;

function loadScript() {
	if (window.faceapi) return Promise.resolve(window.faceapi);

	if (scriptPromise) return scriptPromise;

	scriptPromise = new Promise((resolve, reject) => {
		const script = document.createElement('script');

		script.src = FACE_API_SRC;
		script.async = true;
		script.crossOrigin = 'anonymous';
		script.onload = () =>
			window.faceapi
				? resolve(window.faceapi)
				: reject(new Error('face-api cargó pero no quedó disponible.'));
		script.onerror = () => {
			scriptPromise = null;
			reject(new Error('No se pudo cargar el detector de estado de ánimo.'));
		};

		document.head.appendChild(script);
	});

	return scriptPromise;
}

async function loadModels() {
	if (modelsPromise) return modelsPromise;

	modelsPromise = loadScript()
		.then((faceapi) =>
			Promise.all([
				faceapi.nets.tinyFaceDetector.loadFromUri(WEIGHTS_PATH),
				faceapi.nets.faceExpressionNet.loadFromUri(WEIGHTS_PATH),
			]),
		)
		.then(() => window.faceapi)
		.catch((cause) => {
			// Que un intento fallido no condene la pantalla: se reintenta la
			// próxima vez que se entra.
			modelsPromise = null;
			throw cause;
		});

	return modelsPromise;
}

/**
 * Prepara el detector. Es idempotente: la segunda llamada devuelve la misma
 * promesa (y no vuelve a bajar script ni pesos).
 *
 * @returns {Promise<boolean>} `true` si el detector quedó listo.
 */
export function prepareDetector() {
	return loadModels()
		.then(() => true)
		.catch(() => false);
}

/**
 * Traduce el objeto de expresiones de face-api al estado de ánimo del catálogo.
 *
 * Sale la de mayor confianza; si no llega al umbral se devuelve `neutral` en
 * lugar de arriesgar una canción equivocada. Es una función pura a propósito:
 * es la parte con reglas y se puede probar sin cámara.
 *
 * @param {Record<string, number>} expressions Expresiones con su confianza.
 * @returns {{mood: string, expression: string, confidence: number}}
 */
export function moodFromExpressions(expressions) {
	const [expression, confidence] = Object.entries(expressions ?? {})
		.filter(([name]) => EXPRESSION_TO_MOOD[name])
		.reduce((best, current) => (current[1] > best[1] ? current : best), [
			'neutral',
			0,
		]);

	return {
		mood:
			confidence >= CONFIDENCE_THRESHOLD
				? EXPRESSION_TO_MOOD[expression]
				: 'neutral',
		expression,
		confidence,
	};
}

/**
 * Normaliza el box de la detección. Según la versión de face-api, el box puede
 * venir en `detection.box` o en `detection.detection.box`.
 */
function normalizeBox(detection) {
	const rawBox = detection?.box ?? detection?.detection?.box ?? null;

	if (!rawBox) return null;

	return {
		x: rawBox.x,
		y: rawBox.y,
		width: rawBox.width,
		height: rawBox.height,
	};
}

/**
 * Detecta solo la cara (sin expresiones) y devuelve su box. Es la detección
 * rápida que se corre al tocar "Analizar" para mostrar el recuadro al instante,
 * antes de que termine el análisis completo de expresiones.
 *
 * @param {HTMLVideoElement} video
 * @param {number} [inputSize]
 * @returns {Promise<{x:number, y:number, width:number, height:number}|null>}
 */
export async function detectFaceBox(video, inputSize = 320) {
	const faceapi = await loadModels();

	const detection = await faceapi.detectSingleFace(
		video,
		new faceapi.TinyFaceDetectorOptions({ inputSize }),
	);

	return normalizeBox(detection);
}

/**
 * Analiza un frame de video y devuelve el estado de ánimo.
 *
 * `box` son las coordenadas de la cara en el frame, en píxeles del video. El
 * llamador las escala al tamaño renderizado para dibujar un recuadro sobre la
 * cara detectada (feedback de "te escaneé"). No se usa para decidir la emoción.
 *
 * @param {HTMLVideoElement} video Video ya reproduciendo.
 * @param {number} [inputSize] Tamaño de entrada del detector. El default
 *   (320) es lo que face-api espera para el tiny y mantiene el análisis barato.
 * @returns {Promise<{
 *   mood: string|null,
 *   expression: string|null,
 *   confidence: number,
 *   hasFace: boolean,
 *   box: {x:number, y:number, width:number, height:number}|null,
 * }>} `mood` es `null` cuando no hay rostro; `hasFace` distingue ese caso del
 *   de "rostro pero sin confianza".
 */
export async function detectMood(video, inputSize = 320) {
	const faceapi = await loadModels();

	const detection = await faceapi
		.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ inputSize }))
		.withFaceExpressions();

	if (!detection) {
		return {
			mood: null,
			expression: null,
			confidence: 0,
			hasFace: false,
			box: null,
		};
	}

	const { mood, expression, confidence } = moodFromExpressions(
		detection.expressions,
	);

	return {
		mood,
		expression,
		confidence,
		hasFace: true,
		box: normalizeBox(detection),
	};
}