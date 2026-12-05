import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useReducedMotion } from "react-native-reanimated";
import { useMoodSongs } from "@synthos/shared";
import { LockIcon } from "../../components/icons";
import MoodCamera from "../../components/mood/MoodCamera/MoodCamera";
import MoodGlow from "../../components/mood/MoodGlow/MoodGlow";
import MoodPicker from "../../components/mood/MoodPicker/MoodPicker";
import MoodResults from "../../components/mood/MoodResults/MoodResults";
import BackButton from "../../components/ui/BackButton/BackButton";
import { showActionError } from "../../lib/toastMessages";
import { colors, spacing } from "../../theme";
import { MOOD_STYLES as styles } from "./Mood.styles";

/**
 * Recomendaciones por estado de ánimo (TS-20), paridad con la web.
 *
 * La cámara detecta el ánimo en el dispositivo; tras el primer escaneo aparecen
 * las caras para corregirlo y, debajo, las canciones paginadas. Sin permiso o
 * sin detector, las caras se muestran de entrada para elegir a mano.
 */
export default function MoodScreen() {
	const navigation = useNavigation();
	const insets = useSafeAreaInsets();
	const reduceMotion = useReducedMotion();
	const scrollRef = useRef(null);
	const cameraRef = useRef(null);
	const resultsYRef = useRef(0);
	const pendingScrollRef = useRef(false);

	const [scannedMood, setScannedMood] = useState(null);
	const [hasScanned, setHasScanned] = useState(false);
	const [cameraUnavailable, setCameraUnavailable] = useState(false);

	const { mood, songs, songsError, loadSongs } = useMoodSongs();

	useEffect(() => {
		if (songsError) {
			showActionError(songsError, "mood:songs:load", { retry: () => loadSongs(mood) });
		}
	}, [songsError, loadSongs, mood]);

	// Al salir de la pantalla se apaga la cámara: el stack la deja montada.
	useFocusEffect(
		useCallback(() => () => cameraRef.current?.stop(), []),
	);

	const handlePick = useCallback(
		(nextMood) => {
			cameraRef.current?.stop();
			setScannedMood(nextMood);
			loadSongs(nextMood);
		},
		[loadSongs],
	);

	const handleScan = useCallback(
		(nextMood) => {
			setHasScanned(true);
			pendingScrollRef.current = true;
			handlePick(nextMood);
		},
		[handlePick],
	);

	// Tras escanear se baja hasta el final, pero recién cuando llegaron las
	// canciones (o el error) y el contenido ya tiene su alto final.
	const handleContentSizeChange = () => {
		if (!pendingScrollRef.current) return;
		if (songs === null && !songsError) return;

		pendingScrollRef.current = false;
		scrollRef.current?.scrollToEnd({ animated: !reduceMotion });
	};

	const scrollToResults = () => {
		scrollRef.current?.scrollTo({ y: resultsYRef.current, animated: !reduceMotion });
	};

	const showSuggestions = hasScanned || cameraUnavailable;

	return (
		<View style={[styles.container, { paddingTop: insets.top }]}>
			<MoodGlow mood={scannedMood} />

			<ScrollView
				ref={scrollRef}
				contentContainerStyle={[
					styles.content,
					{ paddingBottom: insets.bottom + spacing.xxl },
				]}
				showsVerticalScrollIndicator={false}
				onContentSizeChange={handleContentSizeChange}
			>
				<BackButton onPress={() => navigation.goBack()} />

				<Text style={styles.title} accessibilityRole="header">
					¿Cómo te sientes?
				</Text>

				<View style={styles.cameraSection}>
					<MoodCamera
						ref={cameraRef}
						hasScanned={hasScanned}
						onResult={handleScan}
						onUnavailableChange={setCameraUnavailable}
					/>

					<View style={styles.privacy}>
						<LockIcon size={14} color={colors.lightMuted} />
						<Text style={styles.privacyText}>Se analiza en tu dispositivo</Text>
					</View>
				</View>

				{showSuggestions ? (
					<MoodPicker onPick={handlePick} selectedMood={scannedMood} />
				) : null}

				{songsError ? (
					<Pressable
						onPress={() => loadSongs(mood)}
						accessibilityRole="button"
						style={({ pressed }) => [styles.retry, pressed && styles.pressed]}
					>
						<Text style={styles.retryText}>No hay canciones · Reintentar</Text>
					</Pressable>
				) : null}

				{songs !== null && !songsError ? (
					<View
						onLayout={(event) => {
							resultsYRef.current = event.nativeEvent.layout.y;
						}}
					>
						<MoodResults
							key={mood}
							mood={mood}
							songs={songs}
							onPageChange={scrollToResults}
						/>
					</View>
				) : null}
			</ScrollView>
		</View>
	);
}
