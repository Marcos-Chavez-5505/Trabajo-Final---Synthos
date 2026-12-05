import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, ScrollView, Text, View } from "react-native";
import { findActiveLineIndex, usePlayerTime } from "@synthos/shared";
import { spacing } from "../../../theme";
import { useReducedMotionPreference } from "../../ui/Toast/useReducedMotionPreference";
import { LYRICS_PANEL_STYLES as styles } from "./LyricsPanel.styles";

function SyncedLines({ lines, onSeekLine, width }) {
	const { currentTime } = usePlayerTime();
	const activeIndex = findActiveLineIndex(lines, currentTime * 1000);
	const reduceMotion = useReducedMotionPreference();
	const [translateY] = useState(() => new Animated.Value(0));
	const offsets = useRef([]);
	const [viewportHeight, setViewportHeight] = useState(0);
	const [layoutVersion, setLayoutVersion] = useState(0);

	useEffect(() => {
		const offset = offsets.current[Math.max(activeIndex, 0)];
		if (!offset || !viewportHeight) return;

		const target = viewportHeight / 2 - (offset.y + offset.height / 2);

		if (reduceMotion) {
			translateY.setValue(target);
			return;
		}

		Animated.timing(translateY, {
			toValue: target,
			duration: 500,
			easing: Easing.out(Easing.cubic),
			useNativeDriver: true,
		}).start();
	}, [activeIndex, viewportHeight, layoutVersion, reduceMotion, translateY]);

	return (
		<View
			style={styles.viewport}
			onLayout={(event) => setViewportHeight(event.nativeEvent.layout.height)}
		>
			<Animated.View style={[styles.lines, { width, transform: [{ translateY }] }]}>
				{lines.map((line, index) => {
					const isActive = index === activeIndex;
					const lineStyle = [styles.line, isActive && styles.lineActive];

					return (
						<View
							key={`${line.timeMs}-${index}`}
							onLayout={(event) => {
								offsets.current[index] = event.nativeEvent.layout;
								if (index === lines.length - 1) setLayoutVersion((prev) => prev + 1);
							}}
						>
							{onSeekLine ? (
								<Pressable
									onPress={() => onSeekLine(line.timeMs / 1000)}
									accessibilityRole="button"
									accessibilityState={{ selected: isActive }}
								>
									<Text style={lineStyle}>{line.text}</Text>
								</Pressable>
							) : (
								<Text style={lineStyle} accessibilityState={{ selected: isActive }}>
									{line.text}
								</Text>
							)}
						</View>
					);
				})}
			</Animated.View>
		</View>
	);
}

export default function LyricsPanel({ lyrics, onSeekLine, width, bottomInset = 0 }) {
	if (lyrics.isSynced) {
		return <SyncedLines lines={lyrics.lines} onSeekLine={onSeekLine} width={width} />;
	}

	return (
		<ScrollView
			style={styles.viewport}
			contentContainerStyle={[styles.plainContent, { paddingBottom: bottomInset + spacing.lg }]}
			showsVerticalScrollIndicator={false}
		>
			<View style={[styles.lines, { width }]}>
				<Text style={styles.notice}>Letra no sincronizada</Text>
				<Text style={styles.plainText}>{lyrics.text}</Text>
			</View>
		</ScrollView>
	);
}
