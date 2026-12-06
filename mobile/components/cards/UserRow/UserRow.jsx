import { Pressable, Text, View } from "react-native";
import { Avatar, AvatarFallback, AvatarImage } from "../../ui/Avatar/Avatar";
import { USER_ROW_STYLES as styles } from "./UserRow.styles";

/**
 * Fila de persona en listas y búsqueda.
 */
export default function UserRow({
	person,
	onPress,
	action = null,
	badge = null,
	genre = null,
}) {
	return (
		<View style={styles.card}>
			<Pressable
				onPress={onPress}
				disabled={!onPress}
				style={({ pressed }) => [styles.content, pressed && styles.pressed]}
				accessibilityRole={onPress ? "button" : undefined}
				accessibilityHint={onPress ? "Abre el perfil" : undefined}
			>
				<Avatar size={56}>
					<AvatarImage uri={person.avatarUrl} name={person.username} />
					<AvatarFallback name={person.username} />
				</Avatar>

				<View style={styles.text}>
					<View style={styles.titleRow}>
						<Text style={styles.title} numberOfLines={1}>
							{person.username}
						</Text>
						{badge}
					</View>
					<Text style={styles.bio} numberOfLines={2}>
						{person.bio || "Sin bio todavía."}
					</Text>
				</View>
			</Pressable>

			{action || genre ? (
				<View style={styles.footer}>
					{genre ? (
						<View
							style={styles.genrePill}
							accessible
							accessibilityLabel={`Género más escuchado: ${genre}`}
						>
							<Text style={styles.genreText} numberOfLines={1}>
								{genre}
							</Text>
						</View>
					) : null}
					{action ? <View style={styles.action}>{action}</View> : null}
				</View>
			) : null}
		</View>
	);
}
