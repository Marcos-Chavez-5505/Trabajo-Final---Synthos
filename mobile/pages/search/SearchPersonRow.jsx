import { useState } from "react";
import { Text, View } from "react-native";
import { followUser, unfollowUser, useAuth } from "@synthos/shared";
import UserRow from "../../components/cards/UserRow/UserRow";
import FollowButton from "../../components/social/FollowButton/FollowButton";
import { SEARCH_PERSON_ROW_STYLES as styles } from "./SearchPersonRow.styles";
import { showActionError } from "../../lib/toastMessages";

/**
 * Resultado de la búsqueda de personas con botón seguir.
 *
 * La lista ya trae el estado de cada relación en el payload, así que la fila
 * solo ejecuta la mutación puntual y actualiza su propio botón, sin volver a
 * pedir la búsqueda completa.
 */
export default function SearchPersonRow({ person, onPress, showGenre = false }) {
	const { user } = useAuth();
	const viewerId = user?.id ?? null;
	const canFollow = Boolean(viewerId) && String(viewerId) !== String(person.id);

	const [following, setFollowing] = useState(() =>
		Boolean(person.isFollowing),
	);
	const [pending, setPending] = useState(false);

	const toggle = async () => {
		if (!canFollow || pending) return;

		setPending(true);
		const previous = following;
		const optimistic = !previous;
		setFollowing(optimistic);

		try {
			const action = optimistic ? followUser : unfollowUser;
			const next = await action(viewerId, person.id);
			setFollowing(next.isFollowing);
		} catch (cause) {
			setFollowing(previous);
			showActionError(cause, "follow:toggle");
		} finally {
			setPending(false);
		}
	};

	const isMutual = following && Boolean(person.followsMe);
	const followLabel = following
		? "Siguiendo"
		: person.followsMe
			? "Seguir de vuelta"
			: "Seguir";

	return (
		<UserRow
			person={person}
			onPress={onPress}
			genre={showGenre ? person.topGenre : null}
			badge={
				isMutual ? (
					<View style={styles.badge}>
						<View style={styles.badgeDot} />
						<Text style={styles.badgeText} numberOfLines={1}>
							Te sigue
						</Text>
					</View>
				) : null
			}
			action={
				canFollow ? (
					<FollowButton
						canFollow={canFollow}
						isFollowing={following}
						onToggle={toggle}
						pending={pending}
						label={followLabel}
						style={styles.followButton}
					/>
				) : null
			}
		/>
	);
}
