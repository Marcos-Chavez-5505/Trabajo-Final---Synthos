import { View } from "react-native";
import {
	describeHostRating,
	getFilledHostHearts,
	HOST_RATING_HEARTS,
} from "@synthos/shared";
import { HeartIcon, HeartOutlineIcon } from "../../icons";
import { colors } from "../../../theme";
import { HOST_RATING_BADGE_STYLES as styles } from "./HostRatingBadge.styles";

/**
 * Calificación como anfitrión en 5 corazones enteros.
 *
 * El valor exacto no se muestra como texto: va en `accessibilityLabel`. Con
 * `alwaysShow` el estado vacío se dibuja con 5 corazones huecos; sin
 * `alwaysShow`, un perfil sin calificaciones no renderiza nada.
 *
 * @param {object} props
 * @param {number|null|undefined} props.hostRating
 * @param {number} [props.hostRatingsCount]
 * @param {boolean} [props.alwaysShow]
 * @param {number} [props.size]
 * @param {object|Array} [props.style]
 */
export default function HostRatingBadge({
	hostRating,
	hostRatingsCount = 0,
	alwaysShow = false,
	size = 20,
	style,
}) {
	const numeric = Number(hostRating);
	const hasRating =
		hostRating !== null &&
		hostRating !== undefined &&
		Number.isFinite(numeric);

	if (!hasRating && !alwaysShow) return null;

	const filled = getFilledHostHearts(hasRating ? numeric : 0);

	return (
		<View
			style={[styles.row, style]}
			accessible
			accessibilityRole="image"
			accessibilityLabel={describeHostRating(
				hasRating ? numeric : null,
				hostRatingsCount,
			)}
		>
			{Array.from({ length: HOST_RATING_HEARTS }, (_, index) => {
				const Icon = index < filled ? HeartIcon : HeartOutlineIcon;

				return (
					<Icon key={index} size={size} color={colors.salmon} />
				);
			})}
		</View>
	);
}
