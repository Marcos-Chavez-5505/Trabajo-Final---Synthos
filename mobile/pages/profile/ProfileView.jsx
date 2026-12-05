import { useRef, useState } from "react";
import {
        ActivityIndicator,
        Pressable,
        ScrollView,
        Text,
        View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useNavigation } from "@react-navigation/native";
import { RecommendationProvider, useAuth, useFollow } from "@synthos/shared";
import ProfileHeader from "../../components/profile/ProfileHeader/ProfileHeader";
import RecommendationSection from "../../components/recommendation/RecommendationSection/RecommendationSection";
import MenuSheet from "../../components/ui/MenuSheet";
import ProfileEdit from "./ProfileEdit";
import {
        EllipsisIcon,
        LogoutIcon,
        PencilLineIcon,
} from "../../components/icons";
import { colors, spacing } from "../../theme";
import { PROFILE_STYLES as styles } from "./ProfileView.styles";

export default function ProfileScreen() {
        const navigation = useNavigation();
        const { user, loading, logout, updateProfile, uploadProfilePicture } =
                useAuth();
        const follow = useFollow(user?.id ?? null);
        const scrollRef = useRef(null);
        const [menuOpen, setMenuOpen] = useState(false);
        const [editOpen, setEditOpen] = useState(false);
        const [editSession, setEditSession] = useState(0);
        const pendingActionRef = useRef(null);

        if (loading) {
                return (
                        <View style={styles.loadingContainer}>
                                <ActivityIndicator color={colors.fucsia} />
                                <StatusBar style="light" />
                        </View>
                );
        }

        if (!user) {
                return (
                        <View style={styles.container}>
                                <Text style={styles.bio}>
                                        Iniciá sesión para ver tu perfil.
                                </Text>
                                <StatusBar style="light" />
                        </View>
                );
        }

        const handleLogout = async () => {
                await logout();
                // No navegamos manualmente: al setear `user = null` el Stack
                // condicional de App.jsx desmonta el grupo autenticado y monta
                // el grupo de auth (Landing/Login/Register) solo.
        };

        const openAuthor = (author) => {
                if (!author?.id) return;

                if (String(author.id) === String(user.id)) {
                        navigation.navigate("Profile");
                        return;
                }

                navigation.navigate("ProfilePublic", { userId: author.id });
        };

        const handleMenuDismissed = () => {
                const action = pendingActionRef.current;
                pendingActionRef.current = null;

                if (action === "edit") {
                        setEditSession((value) => value + 1);
                        setEditOpen(true);
                }
        };

        const openFollowers = (relation) =>
                navigation.navigate("FollowList", {
                        userId: user.id,
                        relation,
                });

        const menuButton = (
                <Pressable
                        onPress={() => setMenuOpen(true)}
                        style={({ pressed }) => [
                                styles.menuButton,
                                pressed && styles.pressed,
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel="Opciones del perfil"
                        hitSlop={spacing.md}
                >
                        <EllipsisIcon size={20} color={colors.textPrimary} />
                </Pressable>
        );

        return (
                <RecommendationProvider userId={user.id}>
                        <View style={styles.container}>
                                <ScrollView
                                        ref={scrollRef}
                                        showsVerticalScrollIndicator={false}
                                        contentContainerStyle={styles.scroll}
                                >
                                        <ProfileHeader
                                                profile={user}
                                                followerCount={follow?.followerCount ?? 0}
                                                followingCount={follow?.followingCount ?? 0}
                                                onSelectRelation={openFollowers}
                                                menuButton={menuButton}
                                        />

                                        <Text style={styles.recommendationsTitle}>Recomendaciones</Text>
                                        <RecommendationSection
                                                emptyMessage="Todavía no te recomendaron ninguna canción."
                                                onOpenAuthor={openAuthor}
                                                scrollViewRef={scrollRef}
                                        />
                                </ScrollView>

                                <StatusBar style="light" />
                        </View>

                        <MenuSheet
                                open={menuOpen}
                                onClose={() => setMenuOpen(false)}
                                onDismissed={handleMenuDismissed}
                                accessibilityLabel="Opciones del perfil"
                                actions={[
                                        {
                                                key: "edit",
                                                label: "Editar perfil",
                                                Icon: PencilLineIcon,
                                                onPress: () => {
                                                        pendingActionRef.current = "edit";
                                                },
                                        },
                                        {
                                                key: "logout",
                                                label: "Cerrar sesión",
                                                Icon: LogoutIcon,
                                                destructive: true,
                                                onPress: handleLogout,
                                        },
                                ]}
                        />

                        <ProfileEdit
                                open={editOpen}
                                onClose={() => setEditOpen(false)}
                                session={editSession}
                                user={user}
                                updateProfile={updateProfile}
                                uploadProfilePicture={uploadProfilePicture}
                        />
                </RecommendationProvider>
        );
}