import { ScrollView, Text, View } from "react-native";
import { HORIZONTAL_SECTION_STYLES as styles } from "./HorizontalSection.styles";

export default function HorizontalSection({ title, children, trailing = null }) {
	return (
		<View>
			<Text style={styles.title} accessibilityRole="header">
				{title}
			</Text>
			<ScrollView
				horizontal
				showsHorizontalScrollIndicator={false}
				contentContainerStyle={styles.carouselContent}
				style={styles.carousel}
			>
				{children}
				{trailing ? <View style={styles.trailing}>{trailing}</View> : null}
			</ScrollView>
		</View>
	);
}
