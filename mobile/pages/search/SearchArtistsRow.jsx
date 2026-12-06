import { useEffect } from "react";
import { Text, View } from "react-native";
import { useArtists } from "@synthos/shared";
import { spacing } from "../../theme";
import ArtistCard from "../../components/cards/ArtistCard/ArtistCard";
import HorizontalSection from "../../components/layout/HorizontalSection/HorizontalSection";
import { HORIZONTAL_SECTION_STYLES } from "../../components/layout/HorizontalSection/HorizontalSection.styles";
import { showActionError } from "../../lib/toastMessages";

export default function SearchArtistsRow({ query }) {
	const { isCurrent, error, results } = useArtists(query || "", 1);

	useEffect(() => {
		if (error) showActionError(error, "artists:load");
	}, [error]);

	if (error || !isCurrent || results.items.length === 0) return null;

	return (
		<View style={{ marginTop: -spacing.xl }}>
			<HorizontalSection title="Artistas">
				{results.items.map((artist) => (
					<ArtistCard key={artist.id} artist={artist} />
				))}
			</HorizontalSection>
			<Text style={HORIZONTAL_SECTION_STYLES.title} accessibilityRole="header">
				Canciones
			</Text>
		</View>
	);
}
