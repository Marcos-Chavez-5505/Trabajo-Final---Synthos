import { Pressable, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAuth, useUnreadNotificationsCount } from "@synthos/shared";
import { Avatar, AvatarFallback, AvatarImage } from "../../ui/Avatar/Avatar";
import { BellIcon, CameraAIIcon } from "../../icons";
import { colors } from "../../../theme";
import HomePills from "./HomePills";
import { TOP_BAR_STYLES as styles } from "./TopBar.styles";

/**
 * Barra superior del shell: perfil, accesos a catálogos y acciones rápidas.
 *
 * Se monta por página (no en el layout de tabs) para que respete el scroll y
 * los headers propios de cada pantalla. Las páginas que ya aplican padding
 * horizontal no necesitan pasar `style`; el resto puede sumarlo.
 */
export default function TopBar({ style }) {
	const navigation = useNavigation();
	const { user } = useAuth();
	const unreadCount = useUnreadNotificationsCount();

	return (
		<View style={[styles.container, style]}>
			<View style={styles.identity}>
				<Avatar
					size={40}
					onPress={() => navigation.navigate("Profile")}
					accessibilityLabel="Ir a mi perfil"
					hitSlop={4}
				>
					<AvatarImage uri={user?.avatarUrl} name={user?.username} />
					<AvatarFallback name={user?.username} />
				</Avatar>
				<HomePills />
			</View>

			<View style={styles.actions}>
				<Pressable
					onPress={() => navigation.navigate("Notifications")}
					style={styles.actionButton}
					hitSlop={4}
					accessibilityRole="button"
					accessibilityLabel={
						unreadCount > 0
							? `Notificaciones, ${unreadCount} sin leer`
							: "Notificaciones"
					}
				>
					<BellIcon size={22} color={colors.textPrimary} />
					{unreadCount > 0 ? (
						<View style={styles.badge}>
							<Text style={styles.badgeText}>
								{unreadCount > 9 ? "9+" : String(unreadCount)}
							</Text>
						</View>
					) : null}
				</Pressable>
				<Pressable
					onPress={() => navigation.navigate("Mood")}
					style={styles.actionButton}
					hitSlop={4}
					accessibilityRole="button"
					accessibilityLabel="Recomendaciones por estado de ánimo"
				>
					<CameraAIIcon size={22} color={colors.textPrimary} />
				</Pressable>
			</View>
		</View>
	);
}
