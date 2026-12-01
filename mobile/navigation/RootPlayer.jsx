import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePlayer } from "@synthos/shared";
import MiniPlayerBar from "../components/layout/MiniPlayerBar/MiniPlayerBar";
import { ROOT_PLAYER_STYLES as styles } from "./RootPlayer.styles";

/**
 * Mini-player de las pantallas del stack raíz.
 *
 * En las tabs el mini-player sigue viviendo dentro de `BottomTabBar`, arriba
 * del BottomNav. Las pantallas del stack raíz (perfil, edición, listas, salas,
 * mood) se montan por encima de `Main`, así que necesitan su propio dock.
 *
 * Se renderiza en flujo debajo del navegador: cuando aparece reduce el alto
 * disponible y no tapa el final del ScrollView. Si el player está idle no
 * ocupa espacio.
 *
 * @param {object} props
 * @param {boolean} [props.includeSafeArea] Cuando no hay BottomNav raíz, el
 *   dock suma el safe area inferior. Con BottomNav, esa responsabilidad es
 *   del nav para no duplicar el espacio.
 */
export default function RootPlayer({ includeSafeArea = true }) {
	const { isIdle } = usePlayer();
	const insets = useSafeAreaInsets();

	if (isIdle) return null;

	return (
		<View
			style={[
				styles.container,
				{ paddingBottom: includeSafeArea ? insets.bottom : 0 },
			]}
		>
			<MiniPlayerBar />
		</View>
	);
}
