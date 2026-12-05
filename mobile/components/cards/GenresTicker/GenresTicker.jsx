import { useEffect, useState } from "react";
import { ScrollView, Text } from "react-native";
import Animated, {
	cancelAnimation,
	Easing,
	useAnimatedStyle,
	useSharedValue,
	withDelay,
	withRepeat,
	withSequence,
	withTiming,
} from "react-native-reanimated";
import { useReducedMotionPreference } from "../../ui/Toast/useReducedMotionPreference";
import { GENRES_TICKER_STYLES as styles } from "./GenresTicker.styles";

const TICKER_SPEED = 30;
const TICKER_PAUSE = 1500;

export default function GenresTicker({ genres, textStyle, style }) {
	const reducedMotion = useReducedMotionPreference();
	const [containerWidth, setContainerWidth] = useState(0);
	const [contentWidth, setContentWidth] = useState(0);
	const offset = useSharedValue(0);
	const distance = Math.max(0, contentWidth - containerWidth);
	const overflow = distance > 1;

	useEffect(() => {
		cancelAnimation(offset);
		offset.value = 0;
		if (reducedMotion || !overflow) return undefined;

		const travel = (distance / TICKER_SPEED) * 1000;
		const easing = Easing.inOut(Easing.ease);

		offset.value = withRepeat(
			withSequence(
				withDelay(TICKER_PAUSE, withTiming(-distance, { duration: travel, easing })),
				withDelay(TICKER_PAUSE, withTiming(0, { duration: travel, easing })),
			),
			-1,
		);

		return () => cancelAnimation(offset);
	}, [distance, overflow, reducedMotion, offset]);

	const animatedStyle = useAnimatedStyle(() => ({
		transform: [{ translateX: offset.value }],
	}));

	return (
		<ScrollView
			horizontal
			scrollEnabled={reducedMotion && overflow}
			showsHorizontalScrollIndicator={false}
			style={[styles.container, style]}
			onLayout={(event) => setContainerWidth(event.nativeEvent.layout.width)}
		>
			<Animated.View style={animatedStyle}>
				<Text
					style={textStyle}
					numberOfLines={1}
					accessibilityLabel={genres.join(", ")}
					onLayout={(event) => setContentWidth(event.nativeEvent.layout.width)}
				>
					{genres.join(" · ")}
				</Text>
			</Animated.View>
		</ScrollView>
	);
}
