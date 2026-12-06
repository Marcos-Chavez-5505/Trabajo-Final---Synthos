import { Pressable, Text } from "react-native";
import { FOLLOW_BUTTON_STYLES as styles } from "./FollowButton.styles";

/**
 * Botón seguir / dejar de seguir.
 *
 * Es presentacional: el estado y la mutación viven en `useFollow` (perfil) o
 * en la fila de búsqueda. Devuelve `null` cuando no corresponde mostrarlo
 * (sin sesión o el perfil es el propio).
 *
 * `variant="pill"` usa la forma de los botones del rediseño (alto 40, radio
 * full). El default conserva el botón compacto que usa el resto de la app.
 */
export default function FollowButton({
	canFollow,
	isFollowing,
	onToggle,
	pending = false,
	loading = false,
	compact = false,
	variant = "default",
	style,
	label,
}) {
	if (!canFollow) return null;

	const disabled = pending || loading;

	return (
		<Pressable
			onPress={onToggle}
			disabled={disabled}
			style={({ pressed }) => [
				styles.button,
				compact && styles.compactButton,
				variant === "pill" && styles.pillButton,
				isFollowing && styles.followingButton,
				pressed && styles.pressed,
				disabled && styles.disabled,
				style,
			]}
			accessibilityRole="button"
			accessibilityLabel={isFollowing ? "Dejar de seguir" : (label ?? "Seguir")}
			accessibilityState={{
				selected: isFollowing,
				disabled,
				busy: disabled,
			}}
		>
			<Text style={[styles.label, compact && styles.compactLabel]}>
				{loading
					? "Cargando…"
					: (label ?? (isFollowing ? "Siguiendo" : "Seguir"))}
			</Text>
		</Pressable>
	);
}
