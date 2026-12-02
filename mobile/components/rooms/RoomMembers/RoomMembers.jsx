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
import { copyText } from "../../../lib/clipboard";
import { showSuccess } from "../../../lib/toastMessages";
import { ROOM_MEMBERS_STYLES as styles } from "./RoomMembers.styles";

// Mismas reglas de cupo que la tarjeta del listado (roomCardModel): la
// anfitriona se muestra aparte y el tope de 9 evita desbordes.
const DEFAULT_CAPACITY = 10;
const MAX_GUEST_SLOTS = 9;

/**
 * Integrantes de la sala (sin la anfitriona, que va en la cabecera).
 *
 * - El título lleva el cupo: "Integrantes 3/10" (incluye a la anfitriona).
 * - Sin nadie más: estado vacío con el código de la sala para compartir.
 * - Los lugares libres se muestran como círculos punteados debajo de la lista.
 * - Quien está desconectado se ve atenuado.
 * - La anfitriona puede expulsar desde el menú de cada persona.
 */
export default function RoomMembers({
	room,
	viewerId,
	isHost,
	onlineIds,
	onKick,
	onMemberPress,
}) {
	const [selectedMember, setSelectedMember] = useState(null);
	const pendingKickRef = useRef(null);

	const guests = (room.members ?? [])
		.filter((member) => member.role !== "host")
		.sort((a, b) =>
			(a.username || "").localeCompare(b.username || "", "es", {
				sensitivity: "base",
			}),
		);

	const capacity = room.maxCapacity ?? DEFAULT_CAPACITY;
	const slots = Math.min(Math.max(0, capacity - 1), MAX_GUEST_SLOTS);
	const empty = Math.max(0, slots - guests.length);

	// El menú se cierra antes de pedir la confirmación, para no superponer el
	// sheet con el Alert nativo.
	function handleDismissed() {
		const member = pendingKickRef.current;
		pendingKickRef.current = null;

		if (member) onKick(member.userId, member.username);
	}

	return (
		<View style={styles.container}>
			<View style={styles.titleRow}>
				<Text style={styles.title}>Integrantes</Text>
				<Text style={styles.titleCount}>
					{(room.members ?? []).length} / {room.maxCapacity ?? "—"}
				</Text>
			</View>

			{guests.length === 0 ? (
				<EmptyMembers code={room.code} />
			) : (
				<>
					<View style={styles.list}>
						{guests.map((member) => {
							const online = onlineIds.has(String(member.userId));
							const name = member.username || "Usuario";

							return (
								<View key={member.userId} style={styles.row}>
									<Pressable
										onPress={
											onMemberPress ? () => onMemberPress(member) : undefined
										}
										disabled={!onMemberPress}
										style={styles.person}
										accessibilityRole={onMemberPress ? "button" : undefined}
										accessibilityLabel={
											onMemberPress
												? `Ver perfil de ${name}, ${online ? "en línea" : "desconectado"}`
												: undefined
										}
									>
										<View
											style={[
												styles.avatarWrapper,
												online ? null : styles.offline,
											]}
										>
											<Avatar size={40}>
												<AvatarImage
													uri={member.avatarUrl}
													name={member.username}
												/>
												<AvatarFallback name={member.username} />
											</Avatar>

											<View
												style={[
													styles.onlineDot,
													online
														? styles.onlineDotActive
														: styles.onlineDotInactive,
												]}
												accessibilityElementsHidden
												importantForAccessibility="no-hide-descendants"
											/>
										</View>

										<Text
											style={[styles.name, online ? null : styles.offline]}
											numberOfLines={1}
										>
											{name}
											{String(member.userId) === String(viewerId) ? (
												<Text style={styles.self}> (vos)</Text>
											) : null}
										</Text>
									</Pressable>

									{isHost ? (
										<Pressable
											onPress={() => setSelectedMember(member)}
											style={({ pressed }) => [
												styles.menuButton,
												pressed && styles.pressed,
											]}
											accessibilityRole="button"
											accessibilityLabel={`Opciones de ${name}`}
											hitSlop={spacing.sm}
										>
											<EllipsisIcon size={20} color={colors.textPrimary} />
										</Pressable>
									) : null}
								</View>
							);
						})}
					</View>

					{empty > 0 ? <FreeSlots count={empty} /> : null}
				</>
			)}

			{isHost ? (
				<MenuSheet
					open={Boolean(selectedMember)}
					onClose={() => setSelectedMember(null)}
					onDismissed={handleDismissed}
					title={selectedMember?.username}
					actions={[
						{
							key: "kick",
							label: "Expulsar de la sala",
							Icon: GavelIcon,
							destructive: true,
							onPress: () => {
								pendingKickRef.current = selectedMember;
							},
						},
					]}
				/>
			) : null}
		</View>
	);
}

function FreeSlots({ count }) {
	const label = `${count} ${count === 1 ? "lugar libre" : "lugares libres"}`;

	return (
		<View style={styles.freeSlots}>
			{Array.from({ length: count }, (_, index) => (
				<View
					key={index}
					style={styles.freeSlot}
					accessibilityElementsHidden
					importantForAccessibility="no-hide-descendants"
				/>
			))}
			<Text style={styles.freeSlotsLabel}>{label}</Text>
		</View>
	);
}

function EmptyMembers({ code }) {
	async function handleCopyCode() {
		const copied = await copyText(code);

		if (copied) showSuccess("room:code:copy");
	}

	return (
		<View style={styles.empty}>
			<View style={styles.emptyCopy}>
				<Text style={[styles.emptyText, styles.emptyTitle]}>
					Todavía no hay nadie más.
				</Text>
				<Text style={styles.emptyText}>
					Compartí el código{" "}
					<Text style={styles.emptyCode}>{code}</Text> para que se sumen.
				</Text>
			</View>

			<Pressable
				onPress={handleCopyCode}
				style={({ pressed }) => [styles.copyButton, pressed && styles.pressed]}
				accessibilityRole="button"
				accessibilityLabel={`Copiar código de sala ${code}`}
			>
				<Text style={styles.copyLabel}>Copiar</Text>
			</Pressable>
		</View>
	);
}
