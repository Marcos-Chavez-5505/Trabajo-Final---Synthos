import { useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import Animated, {
	FadeIn,
	FadeOut,
	useAnimatedStyle,
	useReducedMotion,
	useSharedValue,
	withRepeat,
	withSequence,
	withTiming,
} from "react-native-reanimated";
import { useCameraPermissions } from "expo-camera";
import { WebView } from "react-native-webview";
import { moodFromExpressions } from "@synthos/shared";
import { colors, radius, withAlpha } from "../../../theme";
import { CameraAIIcon, CloseIcon } from "../../icons";
import { buildMoodCameraHtml } from "./moodCameraHtml";
import { MOOD_CAMERA_STYLES as styles } from "./MoodCamera.styles";

// Origen https: getUserMedia solo funciona en un contexto seguro.
const WEBVIEW_BASE_URL = "https://localhost";

const CAMERA_ERRORS = {
	NotAllowedError: "Sin permiso de cámara",
	NotSupportedError: "Cámara no compatible",
};

/**
 * Cuadro de la cámara de la pantalla de ánimo (paridad con la web).
 *
 * Apagada: todo el cuadro es un botón. Encendida: un WebView corre la cámara,
 * el recuadro en vivo y el análisis con face-api (ver `moodCameraHtml.js`); los
 * controles (obturador, cerrar y el mensaje de estado) son nativos y van encima.
 *
 * @param {object} props
 * @param {React.Ref<{stop: () => void}>} [props.ref] Permite apagar la cámara
 *   desde la pantalla (al elegir una emoción a mano).
 * @param {boolean} props.hasScanned Ya hubo un escaneo exitoso (cambia el texto).
 * @param {(mood: string) => void} props.onResult Estado de ánimo detectado.
 * @param {(unavailable: boolean) => void} props.onUnavailableChange Sin
 *   permiso o sin detector: la pantalla muestra las caras para elegir a mano.
 */
export default function MoodCamera({ ref, hasScanned, onResult, onUnavailableChange }) {
	const webViewRef = useRef(null);
	const reduceMotion = useReducedMotion();
	const [permission, requestPermission] = useCameraPermissions();

	// idle | requesting (permiso) | starting (WebView montado) | on | error
	const [phase, setPhase] = useState("idle");
	const [cameraError, setCameraError] = useState(null);
	const [detector, setDetector] = useState("loading"); // loading | ready | error
	const [analyzing, setAnalyzing] = useState(false);
	const [faceVisible, setFaceVisible] = useState(null);
	const [notice, setNotice] = useState(null);

	const html = useMemo(
		() =>
			buildMoodCameraHtml({
				accent: colors.fucsia,
				accentSoft: withAlpha(colors.fucsia, 0.2),
				accentStrong: withAlpha(colors.fucsia, 0.8),
				highlight: colors.lighter,
				faceRadius: radius["2xl"],
			}),
		[],
	);

	function stop() {
		webViewRef.current?.injectJavaScript(
			"window.synthosMood && window.synthosMood.stop(); true;",
		);
		setPhase("idle");
		setAnalyzing(false);
		setFaceVisible(null);
		setNotice(null);
	}

	useImperativeHandle(ref, () => ({ stop }));

	const detectorUnavailable = detector === "error";
	const unavailable = phase === "error" || detectorUnavailable;

	useEffect(() => {
		onUnavailableChange?.(unavailable);
	}, [unavailable, onUnavailableChange]);

	async function start() {
		setCameraError(null);
		setNotice(null);
		setFaceVisible(null);
		setPhase("requesting");

		let current = permission;
		if (!current?.granted) current = await requestPermission();

		if (!current?.granted) {
			setPhase("error");
			setCameraError(CAMERA_ERRORS.NotAllowedError);
			return;
		}

		// Cada encendido monta un WebView nuevo, que vuelve a cargar el detector
		// (los pesos salen de la caché HTTP): hasta su aviso, no está listo.
		setDetector("loading");
		setPhase("starting");
	}

	function analyze() {
		if (analyzing || detector !== "ready") return;
		setAnalyzing(true);
		setNotice(null);
		webViewRef.current?.injectJavaScript(
			"window.synthosMood && window.synthosMood.analyze(); true;",
		);
	}

	function handleMessage(event) {
		let message;
		try {
			message = JSON.parse(event.nativeEvent.data);
		} catch {
			return;
		}

		switch (message.type) {
			case "camera-ready":
				setPhase("on");
				break;
			case "camera-error":
				setPhase("error");
				setCameraError(CAMERA_ERRORS[message.name] ?? "No encontramos una cámara");
				break;
			case "detector-ready":
				setDetector("ready");
				break;
			case "detector-error":
				// Sin detector la cámara no sirve: se apaga y se elige a mano.
				setDetector("error");
				stop();
				break;
			case "face":
				setFaceVisible(Boolean(message.visible));
				break;
			case "result":
				setAnalyzing(false);
				if (!message.hasFace) {
					setNotice("No te vemos, mira a la cámara");
					break;
				}
				stop();
				onResult(moodFromExpressions(message.expressions).mood);
				break;
			case "analyze-error":
				setAnalyzing(false);
				setNotice("No pudimos analizar, intenta de nuevo");
				break;
			default:
				break;
		}
	}

	const cameraMounted = phase === "starting" || phase === "on";
	const cameraOn = phase === "on";
	const canStart = (phase === "idle" || phase === "error") && !detectorUnavailable;
	const detectorReady = detector === "ready";

	// Un solo mensaje de estado, siempre dentro del cuadro (igual que la web).
	let status = null;
	if (phase === "requesting" || phase === "starting") status = "Encendiendo…";
	else if (detectorUnavailable) status = "Elige cómo te sientes abajo";
	else if (cameraError) status = cameraError;
	else if (cameraOn && analyzing) status = null;
	else if (cameraOn && faceVisible === false) status = "No te vemos, mira a la cámara";
	else if (cameraOn && notice) status = notice;
	else if (cameraOn && faceVisible) status = "Toca el botón para analizar";
	else if (cameraOn) status = "Encuadra tu rostro";
	else status = hasScanned ? "Toca para escanear otra vez" : "Toca para empezar";

	return (
		<View style={styles.frame}>
			{cameraMounted && (
				<WebView
					ref={webViewRef}
					source={{ html, baseUrl: WEBVIEW_BASE_URL }}
					originWhitelist={["*"]}
					onMessage={handleMessage}
					javaScriptEnabled
					allowsInlineMediaPlayback
					mediaPlaybackRequiresUserAction={false}
					mediaCapturePermissionGrantType="grant"
					scrollEnabled={false}
					style={[styles.webView, !cameraOn && styles.hidden]}
					containerStyle={styles.webViewContainer}
				/>
			)}

			{!cameraOn && (
				<Pressable
					onPress={start}
					disabled={!canStart}
					accessibilityRole="button"
					accessibilityLabel={hasScanned ? "Escanear otra vez" : "Activar cámara"}
					accessibilityState={{ disabled: !canStart }}
					style={[styles.idleButton, !canStart && styles.disabled]}
				>
					{({ pressed }) => (
						<CameraAIIcon
							size={80}
							color={pressed && canStart ? colors.light : colors.plaster}
						/>
					)}
				</Pressable>
			)}

			{canStart && !reduceMotion && <PulseRing />}

			{cameraOn && (
				<>
					<Pressable
						onPress={stop}
						accessibilityRole="button"
						accessibilityLabel="Apagar cámara"
						hitSlop={8}
						style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
					>
						<CloseIcon size={20} color={colors.lighter} />
					</Pressable>

					<Pressable
						onPress={analyze}
						disabled={analyzing || !detectorReady}
						accessibilityRole="button"
						accessibilityLabel={detectorReady ? "Analizar mi estado" : "Preparando detector"}
						accessibilityState={{ disabled: analyzing || !detectorReady, busy: analyzing }}
						style={({ pressed }) => [styles.shutter, pressed && styles.pressed]}
					>
						<View
							style={[
								styles.shutterCore,
								(analyzing || !detectorReady) && styles.shutterCoreDisabled,
							]}
						/>
						{!detectorReady && (
							<ActivityIndicator
								color={colors.fucsia}
								size="large"
								style={styles.shutterSpinner}
							/>
						)}
					</Pressable>
				</>
			)}

			{status ? (
				<Animated.View
					key={status}
					entering={FadeIn.duration(200)}
					exiting={FadeOut.duration(150)}
					style={[styles.status, cameraOn ? styles.statusTop : styles.statusBottom]}
					pointerEvents="none"
				>
					<Text style={styles.statusText} accessibilityLiveRegion="polite">
						{status}
					</Text>
				</Animated.View>
			) : null}
		</View>
	);
}

/** Borde fucsia que late para invitar a tocar el cuadro. */
function PulseRing() {
	const opacity = useSharedValue(0.15);

	useEffect(() => {
		opacity.value = withRepeat(
			withSequence(
				withTiming(0.7, { duration: 1200 }),
				withTiming(0.15, { duration: 1200 }),
			),
			-1,
		);
	}, [opacity]);

	const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

	return <Animated.View pointerEvents="none" style={[styles.pulse, animatedStyle]} />;
}
