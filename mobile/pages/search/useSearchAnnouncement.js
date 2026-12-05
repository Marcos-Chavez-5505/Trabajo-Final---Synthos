import { useEffect } from "react";
import { AccessibilityInfo } from "react-native";

export default function useSearchAnnouncement({ query, isLoading, error, total }) {
	useEffect(() => {
		if (!query || isLoading) return;

		AccessibilityInfo.announceForAccessibility(
			error
				? "No pudimos completar la búsqueda"
				: `${total} ${total === 1 ? "resultado" : "resultados"} para "${query}"`,
		);
	}, [query, isLoading, error, total]);
}
