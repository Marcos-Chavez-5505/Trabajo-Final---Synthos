import { useCallback, useEffect, useRef, useState } from "react";
import {
	ActivityIndicator,
	ScrollView,
	Text,
	View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useNavigation } from "@react-navigation/native";
import { useAuth, useFollow, useProfilePublic, RecommendationProvider } from "@synthos/shared";
import FollowButton from "../../components/social/FollowButton/FollowButton";
import ProfileHeader from "../../components/profile/ProfileHeader/ProfileHeader";
import RecommendationSection from "../../components/recommendation/RecommendationSection/RecommendationSection";
import RecommendSongSheet from "../../components/recommendation/RecommendSongSheet/RecommendSongSheet";
import Button from "../../components/ui/Button";
import BackButton from "../../components/ui/BackButton";
import { PROFILE_STYLES } from "./ProfileView.styles";
import { PROFILE_PUBLIC_STYLES as styles } from "./ProfilePublic.styles";
import { colors } from "../../theme";
import { showActionError } from "../../lib/toastMessages";

/**
 * Perfil público de otra persona.
 *
 * Es la pantalla a la que deben apuntar los avatares y nombres de usuario.
 * `Profile` sigue siendo el perfil propio (con edición y cierre de sesión).
 */
export default function ProfilePublicScreen(props) {
	const [retryKey, setRetryKey] = useState(0);
	const retry = useCallback(() => setRetryKey((value) => value + 1), []);

	return <ProfilePublicContent key={retryKey} {...props} retry={retry} />;
}

function ProfilePublicContent({ route, retry }) {
	const navigation = useNavigation();
	const { user } = useAuth();
	const scrollRef = useRef(null);
	const [recommendOpen, setRecommendOpen] = useState(false);
	const [recommendSession, setRecommendSession] = useState(0);
	const [recToast, setRecToast] = useState(null);
	const userId = route.params?.userId;
	const { isCurrent, person, hasError } = useProfilePublic(userId);
	const follow = useFollow(person?.id ?? null);

	useEffect(() => {
		if (hasError) showActionError(null, "profile:load", { retry });
	}, [hasError, retry]);

	// `useFollow` guarda en `error` tanto fallos de carga del estado como del
	// toggle: solo mostramos el toast cuando el error viene de un click nuestro.
	const togglingRef = useRef(false);
	useEffect(() => {
		if (!togglingRef.current || follow.pending) return;
		if (follow.error) showActionError(follow.error, "follow:toggle");
		togglingRef.current = false;
	}, [follow.error, follow.pending]);

	const handleToggle = () => {
		togglingRef.current = true;
		return follow.toggle();
	};

	const isSelf =
		Boolean(user?.id) && String(userId) === String(user.id);

	// El perfil propio no se muestra acá: `/perfil` es la pantalla con edición.
	useEffect(() => {
		if (isSelf) navigation.replace("Profile");
	}, [isSelf, navigation]);

	const openAuthor = (author) => {
		if (!author?.id) return;

		if (String(author.id) === String(user?.id ?? "")) {
			navigation.navigate("Profile");
			return;
		}

		navigation.navigate("ProfilePublic", { userId: author.id });
	};

	if (!userId) {
		return (
			<View style={PROFILE_STYLES.container}>
				<Text style={styles.message}>No encontramos esa persona.</Text>
				<BackButton onPress={() => navigation.goBack()} />
				<StatusBar style="light" />
			</View>
		);
	}

	if (isSelf) return null;

	if (!isCurrent) {
		return (
			<View style={PROFILE_STYLES.loadingContainer}>
				<ActivityIndicator color={colors.fucsia} />
				<StatusBar style="light" />
			</View>
		);
	}

	if (hasError || !person) {
		return (
			<View style={PROFILE_STYLES.container}>
				<Text style={styles.message}>
					No hay un perfil para mostrar.
				</Text>
				<BackButton onPress={() => navigation.goBack()} />
				<StatusBar style="light" />
			</View>
		);
	}

	const handleRecommendSong = () => {
		setRecToast(null);
		setRecommendSession((value) => value + 1);
		setRecommendOpen(true);
	};

	const handleRecommendSent = () => {
		setRecToast("¡Recomendación enviada!");
	};

	const recommendDisabled = follow.loading || !follow.isMutual;
	const recommendLabel = follow.loading
		? "Cargando…"
		: "Recomendar canción";

	return (
		<RecommendationProvider userId={person.id}>
			<View style={PROFILE_STYLES.container}>
				<ScrollView
					ref={scrollRef}
					showsVerticalScrollIndicator={false}
					contentContainerStyle={styles.scroll}
				>
					<BackButton onPress={() => navigation.goBack()} />

					<ProfileHeader
						profile={person}
						followerCount={follow.followerCount}
						followingCount={follow.followingCount}
						onSelectRelation={(relation) =>
							navigation.navigate("FollowList", {
								userId: person.id,
								relation,
							})
						}
					>
						<View style={styles.actionsSection}>
							<View style={styles.actionsRow}>
								<FollowButton
									variant="pill"
									canFollow={follow.canFollow}
									isFollowing={follow.isFollowing}
									onToggle={handleToggle}
									pending={follow.pending}
									loading={follow.loading}
									style={styles.followButton}
								/>

								<View style={styles.recommendColumn}>
									<Button
										variant="secondary"
										onPress={handleRecommendSong}
										disabled={recommendDisabled}
										style={styles.recommendButton}
									>
										{recommendLabel}
									</Button>

									<View style={styles.noticeSlot}>
										{recToast ? (
											<Text
												style={[styles.notice, styles.noticeSuccess]}
												numberOfLines={2}
											>
												{recToast}
											</Text>
										) : !follow.loading && !follow.isMutual ? (
											<Text style={styles.notice} numberOfLines={2}>
												Necesitás seguirse mutuamente para recomendarle una
												canción.
											</Text>
										) : null}
									</View>
								</View>
							</View>
						</View>
					</ProfileHeader>

					<Text style={PROFILE_STYLES.recommendationsTitle}>
						Recomendaciones
					</Text>
					<RecommendationSection
						emptyMessage="Todavía no hay recomendaciones de esta persona."
						onOpenAuthor={openAuthor}
						scrollViewRef={scrollRef}
					/>
				</ScrollView>

				<StatusBar style="light" />
			</View>

			<RecommendSongSheet
				open={recommendOpen}
				onClose={() => setRecommendOpen(false)}
				onSent={handleRecommendSent}
				session={recommendSession}
			/>
		</RecommendationProvider>
	);
}
