import { Text, useWindowDimensions, View } from "react-native";
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
} from "../../ui/Avatar/Avatar";
import FollowStats from "../../social/FollowStats/FollowStats";
import HostRatingBadge from "../../social/HostRatingBadge/HostRatingBadge";
import ProfileBio from "../ProfileBio/ProfileBio";
import { PROFILE_HEADER_STYLES as styles } from "./ProfileHeader.styles";

const WIDE_BREAKPOINT = 600;

/**
 * Cabecera compartida por el perfil propio y el público.
 *
 * Teléfono: avatar + nombre + menú en la primera fila; seguidores, bio y rating
 * debajo. Desde 600 dp: avatar, nombre, stats y bio en fila, con el rating
 * debajo. El separador cierra la cabecera. `children` se renderiza antes del
 * separador para que `ProfilePublic` pueda insertar su fila de acciones en el
 * orden de la web.
 *
 * @param {object} props
 * @param {{username: string, avatarUrl?: string|null, bio?: string, hostRating?: number|null, hostRatingsCount?: number}} props.profile
 * @param {number} props.followerCount
 * @param {number} props.followingCount
 * @param {(relation: "seguidores"|"siguiendo") => void} [props.onSelectRelation]
 * @param {React.ReactNode} [props.menuButton] Solo el perfil propio.
 * @param {React.ReactNode} [props.children] Contenido entre la cabecera y el separador.
 * @param {object|Array} [props.style]
 */
export default function ProfileHeader({
	profile,
	followerCount,
	followingCount,
	onSelectRelation,
	menuButton = null,
	children,
	style,
}) {
	const { width } = useWindowDimensions();
	const isWide = width >= WIDE_BREAKPOINT;
	const username = profile?.username ?? "Alguien";

	return (
		<View style={style}>
			{isWide ? (
				<View style={styles.headerWide}>
					<View style={[styles.avatarRing, styles.avatarRingWide]}>
						<Avatar size={160}>
							<AvatarImage uri={profile?.avatarUrl} name={username} />
							<AvatarFallback name={username} />
						</Avatar>
					</View>

					<View style={styles.infoWide}>
						<Text style={styles.nameWide} numberOfLines={1}>
							{username}
						</Text>

						<View style={styles.metaRow}>
							<FollowStats
								variant="inline"
								followerCount={followerCount}
								followingCount={followingCount}
								onSelect={onSelectRelation}
							/>
							<ProfileBio bio={profile?.bio} style={styles.bioWide} />
						</View>

						<HostRatingBadge
							hostRating={profile?.hostRating}
							hostRatingsCount={profile?.hostRatingsCount}
							alwaysShow
							style={styles.hostRating}
						/>
					</View>

					{menuButton}
				</View>
			) : (
				<>
					<View style={styles.identityRow}>
						<View style={[styles.avatarRing, styles.avatarRingPhone]}>
							<Avatar size={128}>
								<AvatarImage uri={profile?.avatarUrl} name={username} />
								<AvatarFallback name={username} />
							</Avatar>
						</View>

						<Text style={styles.namePhone} numberOfLines={1}>
							{username}
						</Text>

						{menuButton}
					</View>

					<FollowStats
						variant="inline"
						followerCount={followerCount}
						followingCount={followingCount}
						onSelect={onSelectRelation}
					/>

					<ProfileBio bio={profile?.bio} style={styles.bioPhone} />

					<HostRatingBadge
						hostRating={profile?.hostRating}
						hostRatingsCount={profile?.hostRatingsCount}
						alwaysShow
						style={styles.hostRating}
					/>
				</>
			)}

			{children}

			<View style={styles.separator} />
		</View>
	);
}
