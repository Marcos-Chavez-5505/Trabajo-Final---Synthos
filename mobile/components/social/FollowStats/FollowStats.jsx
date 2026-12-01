import { Pressable, Text, View } from "react-native";
import { FOLLOW_STATS_STYLES as styles } from "./FollowStats.styles";

/**
 * Contadores de seguidores y seguidos.
 *
 * `variant="inline"` muestra "N Seguidores · N Seguidos" en una línea, con los
 * números en color de acento. Es la variante que usa la cabecera del perfil.
 * El default mantiene el layout apilado que ya existía.
 *
 * Si recibe `onSelect`, cada contador abre la lista correspondiente.
 *
 * @param {object} props
 * @param {number} props.followerCount
 * @param {number} props.followingCount
 * @param {(relation: "seguidores"|"siguiendo") => void} [props.onSelect]
 * @param {"default"|"inline"} [props.variant]
 */
export default function FollowStats({
	followerCount,
	followingCount,
	onSelect,
	variant = "default",
}) {
	const canPress = Boolean(onSelect);

	const renderStat = (relation, count, singular, plural) => (
		<Pressable
			onPress={canPress ? () => onSelect(relation) : undefined}
			disabled={!canPress}
			style={({ pressed }) => [
				variant === "inline" ? styles.inlineStat : styles.stat,
				pressed && styles.pressed,
			]}
			accessibilityRole={canPress ? "button" : undefined}
			accessibilityLabel={
				canPress
					? `Ver ${relation === "seguidores" ? "seguidores" : "seguidos"}: ${count}`
					: undefined
			}
		>
			<Text style={variant === "inline" ? styles.inlineValue : styles.value}>
				{count}
			</Text>
			<Text style={variant === "inline" ? styles.inlineLabel : styles.label}>
				{count === 1 ? singular : plural}
			</Text>
		</Pressable>
	);

	if (variant === "inline") {
		return (
			<View style={styles.inlineRow}>
				{renderStat("seguidores", followerCount, "Seguidor", "Seguidores")}
				<Text style={styles.inlineSeparator}>·</Text>
				{renderStat("siguiendo", followingCount, "Seguido", "Seguidos")}
			</View>
		);
	}

	return (
		<View style={styles.row}>
			{renderStat("seguidores", followerCount, "Seguidor", "Seguidores")}
			{renderStat("siguiendo", followingCount, "Seguido", "Seguidos")}
		</View>
	);
}
