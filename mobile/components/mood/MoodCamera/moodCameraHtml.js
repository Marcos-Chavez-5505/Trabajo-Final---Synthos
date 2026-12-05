/**
 * Página que corre dentro del WebView de `MoodCamera`.
 *
 * React Native no puede ejecutar face-api.js (necesita video, canvas y DOM),
 * así que la cámara, el recuadro en vivo y el análisis corren en un WebView con
 * el mismo face-api 0.22.2 que usa la web. La imagen nunca sale del
 * dispositivo: solo viajan a React Native mensajes con el resultado.
 *
 * Mensajes hacia React Native (`window.ReactNativeWebView.postMessage`, JSON):
 *   { type: "camera-ready" }               el video ya se ve
 *   { type: "camera-error", name }         getUserMedia falló (name del error)
 *   { type: "detector-ready" }             face-api y sus pesos cargados
 *   { type: "detector-error" }             no se pudo cargar el detector
 *   { type: "face", visible }              apareció o se perdió la cara
 *   { type: "result", hasFace, expressions } resultado de `analyze()`
 *   { type: "analyze-error" }              el análisis falló
 *
 * Desde React Native se llama con `injectJavaScript`:
 *   window.synthosMood.analyze()  /  window.synthosMood.stop()
 *
 * Las reglas de expresión → estado de ánimo NO viven acá: se envían las
 * expresiones crudas y React Native usa `moodFromExpressions` de shared, igual
 * que la web.
 */

const FACE_API_SRC =
	"https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js";

const WEIGHTS_PATH =
	"https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@0.22.2/weights";

/** Mismos valores que el recuadro en vivo de la web (useFaceTracking). */
const TRACK_INTERVAL_MS = 120;
const TRACK_INPUT_SIZE = 224;
const ANALYZE_INPUT_SIZE = 320;
const MISSES_BEFORE_LOST = 3;

/**
 * Arma el HTML con los colores del tema (vienen de los tokens: este archivo no
 * tiene literales de color).
 *
 * @param {{ accent: string, accentSoft: string, accentStrong: string, highlight: string, faceRadius: number }} theme
 */
export function buildMoodCameraHtml({
	accent,
	accentSoft,
	accentStrong,
	highlight,
	faceRadius,
}) {
	return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
	html, body { margin: 0; height: 100%; overflow: hidden; background: transparent; }
	video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
	#box {
		position: absolute; left: 0; top: 0; width: 0; height: 0;
		box-sizing: border-box; pointer-events: none; opacity: 0;
		border: 2px solid ${accent}; border-radius: ${faceRadius}px;
		transition: left .15s linear, top .15s linear, width .15s linear, height .15s linear, opacity .2s;
	}
	#scan {
		display: none; position: absolute; left: 0; right: 0; top: 0; height: 33.333%;
		pointer-events: none;
		background: linear-gradient(180deg, transparent 46%, ${accentSoft} 48%, ${accentStrong} 49%, ${highlight} 50%, ${accentStrong} 51%, ${accentSoft} 52%, transparent 54%);
		filter: blur(1px) drop-shadow(0 0 6px ${accent});
		animation: scan 1.5s linear infinite;
	}
	@keyframes scan { from { transform: translateY(-100%); } to { transform: translateY(300%); } }
	@media (prefers-reduced-motion: reduce) { #box { transition: none; } }
</style>
<script src="${FACE_API_SRC}"></script>
</head>
<body>
<video id="video" autoplay muted playsinline webkit-playsinline></video>
<div id="box"></div>
<div id="scan"></div>
<script>
(function () {
	var video = document.getElementById("video");
	var box = document.getElementById("box");
	var scan = document.getElementById("scan");
	var stream = null;
	var detectorReady = false;
	var analyzing = false;
	var stopped = false;
	var timer = null;
	var inflight = null;
	var misses = 0;
	var faceVisible = null;

	function post(message) {
		if (window.ReactNativeWebView) {
			window.ReactNativeWebView.postMessage(JSON.stringify(message));
		}
	}

	// El video usa object-fit: cover; el box de face-api viene en píxeles del
	// video y hay que llevarlo al tamaño renderizado (escala + recorte centrado).
	function render(rawBox) {
		if (!rawBox) { box.style.opacity = "0"; return; }
		var vw = video.videoWidth, vh = video.videoHeight;
		var cw = video.clientWidth, ch = video.clientHeight;
		if (!vw || !vh) return;
		var scale = Math.max(cw / vw, ch / vh);
		var offsetX = (cw - vw * scale) / 2;
		var offsetY = (ch - vh * scale) / 2;
		box.style.left = (rawBox.x * scale + offsetX) + "px";
		box.style.top = (rawBox.y * scale + offsetY) + "px";
		box.style.width = (rawBox.width * scale) + "px";
		box.style.height = (rawBox.height * scale) + "px";
		box.style.opacity = "1";
	}

	function setFace(visible) {
		if (visible === faceVisible) return;
		faceVisible = visible;
		post({ type: "face", visible: visible });
	}

	function schedule() {
		if (stopped || analyzing || timer || !detectorReady) return;
		timer = setTimeout(tick, ${TRACK_INTERVAL_MS});
	}

	// Cada detección arranca cuando terminó la anterior: un teléfono lento no
	// encola trabajo. Se toleran algunos frames sin cara antes de darla por
	// perdida, para que el recuadro no parpadee.
	function tick() {
		timer = null;
		if (stopped || analyzing) return;
		if (video.readyState < 2) { schedule(); return; }

		inflight = faceapi
			.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ inputSize: ${TRACK_INPUT_SIZE} }))
			.then(function (detection) {
				if (stopped || analyzing) return;
				if (detection) {
					misses = 0;
					render(detection.box);
					setFace(true);
				} else {
					misses += 1;
					if (misses >= ${MISSES_BEFORE_LOST}) { render(null); setFace(false); }
				}
			})
			.catch(function () {})
			.then(function () { inflight = null; schedule(); });
	}

	function analyze() {
		if (!detectorReady || analyzing || stopped) return;
		analyzing = true;
		clearTimeout(timer);
		timer = null;
		scan.style.display = "block";

		// Espera a que termine la detección en vivo en curso: no compiten por el
		// detector.
		Promise.resolve(inflight)
			.then(function () {
				return faceapi
					.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ inputSize: ${ANALYZE_INPUT_SIZE} }))
					.withFaceExpressions();
			})
			.then(function (result) {
				if (!result) { post({ type: "result", hasFace: false }); return; }
				render(result.detection.box);
				post({ type: "result", hasFace: true, expressions: Object.assign({}, result.expressions) });
			})
			.catch(function () { post({ type: "analyze-error" }); })
			.then(function () {
				analyzing = false;
				scan.style.display = "none";
				schedule();
			});
	}

	function stop() {
		stopped = true;
		clearTimeout(timer);
		if (stream) stream.getTracks().forEach(function (track) { track.stop(); });
		stream = null;
	}

	function startCamera() {
		if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
			post({ type: "camera-error", name: "NotSupportedError" });
			return;
		}

		navigator.mediaDevices
			.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 } }, audio: false })
			.then(function (nextStream) {
				if (stopped) { nextStream.getTracks().forEach(function (t) { t.stop(); }); return; }
				stream = nextStream;
				video.srcObject = nextStream;
				return video.play().then(function () {
					post({ type: "camera-ready" });
					schedule();
				});
			})
			.catch(function (error) {
				post({ type: "camera-error", name: error && error.name });
			});
	}

	function loadDetector() {
		if (!window.faceapi) { post({ type: "detector-error" }); return; }

		Promise.all([
			faceapi.nets.tinyFaceDetector.loadFromUri("${WEIGHTS_PATH}"),
			faceapi.nets.faceExpressionNet.loadFromUri("${WEIGHTS_PATH}"),
		])
			.then(function () {
				detectorReady = true;
				post({ type: "detector-ready" });
				schedule();
			})
			.catch(function () { post({ type: "detector-error" }); });
	}

	window.synthosMood = { analyze: analyze, stop: stop };
	startCamera();
	loadDetector();
})();
</script>
</body>
</html>`;
}
