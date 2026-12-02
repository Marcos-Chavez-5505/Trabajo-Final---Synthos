import { useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
} from "../../ui/Avatar/Avatar";
import MenuSheet from "../../ui/MenuSheet";
import { EllipsisIcon, GavelIcon } from "../../icons";
import { colors, spacing } from "../../../theme";
import { MEMBER_ROW_STYLES as styles } from "./MemberRow.styles";

/**
 * Participante de una playlist colaborativa. El menú de expulsión solo aparece
 * para quien administra y nunca sobre la fila del creador (lo decide quien lo
 * usa). Para el resto, la fila es solo informativa.
 */
export default function MemberRow({
	member,
	canRemove = false,
	onRemove,
	onPress,
}) {
	const [menuOpen, setMenuOpen] = useState(false);
	const pendingRemoveRef = useRef(false);

	// Cerrar el menú antes de pedir la confirmación evita superponer el sheet
	// con el Alert nativo de la pantalla.
	function handleDismissed() {
		if (!pendingRemoveRef.current) return;

		pendingRemoveRef.current = false;
		onRemove?.();
	}

	return (
		<View style={styles.row}>
			<Pressable
				onPress={onPress}
				disabled={!onPress}
				style={styles.person}
				accessibilityRole={onPress ? "button" : undefined}
				accessibilityLabel={
					onPress ? `Ver perfil de ${member.username}` : undefined
				}
			>
				<Avatar size={36}>
					<AvatarImage uri={member.avatarUrl} name={member.username} />
					<AvatarFallback name={member.username} />
				</Avatar>

				<Text style={styles.name} numberOfLines={1}>
					{member.username}
				</Text>
			</Pressable>

			<Text style={styles.role}>
				{member.role === "creator" ? "Creador" : "Colaborador"}
			</Text>

			{canRemove ? (
				<Pressable
					onPress={() => setMenuOpen(true)}
					style={({ pressed }) => [styles.menuButton, pressed && styles.pressed]}
					accessibilityRole="button"
					accessibilityLabel={`Opciones de ${member.username}`}
					hitSlop={spacing.sm}
				>
					<EllipsisIcon size={20} color={colors.textPrimary} />
				</Pressable>
			) : null}

			{canRemove ? (
				<MenuSheet
					open={menuOpen}
					onClose={() => setMenuOpen(false)}
					onDismissed={handleDismissed}
					title={member.username}
					actions={[
						{
							key: "remove",
							label: "Expulsar de la playlist",
							Icon: GavelIcon,
							destructive: true,
							onPress: () => {
								pendingRemoveRef.current = true;
							},
						},
					]}
				/>
			) : null}
		</View>
	);
}
