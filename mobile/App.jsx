import { useCallback, useMemo, useState } from "react";
import {
        NavigationContainer,
        DarkTheme,
        useNavigationContainerRef,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityIndicator, View } from "react-native";
import {
        SafeAreaProvider,
        initialWindowMetrics,
} from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import * as Haptics from "expo-haptics";
import * as SystemUI from "expo-system-ui";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { PortalHost } from "@rn-primitives/portal";
import {
        AuthProvider,
        PlayerProvider,
        NotificationsProvider,
        useAuth,
} from "@synthos/shared";
import { Toaster } from "./components/ui/Toast";
import Landing from "./pages/landing/Landing";
import Login from "./pages/login/Login";
import Register from "./pages/register/Register";
import MainTabs from "./navigation/MainTabs";
import RootPlayer from "./navigation/RootPlayer";
import RootBottomNav from "./navigation/RootBottomNav";
import ExpandedPlayer from "./components/player/ExpandedPlayer/ExpandedPlayer";
import ProfileScreen from "./pages/profile/ProfileView";
import ProfilePublicScreen from "./pages/profile/ProfilePublic";
import FollowListScreen from "./pages/social/FollowList";
import { initApi } from "./config/api";
import { createAudioMotor } from "./lib/audioMotor";
import CreateRoomScreen from "./pages/rooms/CreateRoom";
import RoomDetailScreen from "./pages/rooms/RoomDetail";
import MoodScreen from "./pages/mood/Mood";
import { colors } from "./theme";

initApi();
SystemUI.setBackgroundColorAsync(colors.surface).catch(() => {});

const Stack = createNativeStackNavigator();

// En estas rutas raíz el mini-player no se duplica: Main ya lo tiene dentro de
// su BottomTabBar, y las pantallas de auth no muestran reproducción.
const ROOT_PLAYER_HIDDEN_ROUTES = new Set([
        "Main",
        "Landing",
        "Login",
        "Register",
]);

// El native stack pinta el fondo de cada escena con `colors.background` del
// tema de NavigationContainer. Sin esto usa el tema claro y se ve un flash
// blanco durante las transiciones (especialmente al hacer popToTop).
const navigationTheme = {
        ...DarkTheme,
        colors: {
                ...DarkTheme.colors,
                background: colors.background,
                card: colors.surface,
                text: colors.textPrimary,
                border: colors.border,
                primary: colors.primary,
        },
};

function handleToastShow(item) {
        if (item.status === "error") {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
                        () => {},
                );
        } else if (item.status === "success") {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
                        () => {},
                );
        }
}

function RootNavigator() {
        const { user, loading } = useAuth();
        const navigationRef = useNavigationContainerRef();
        const [rootRouteName, setRootRouteName] = useState(null);

        const syncRootRoute = useCallback(
                (state) => {
                        const rootState = state ?? navigationRef.getRootState();
                        if (!rootState) return;

                        setRootRouteName(rootState.routes[rootState.index]?.name ?? null);
                },
                [navigationRef],
        );

        if (loading) {
                return (
                        <View
                                style={{
                                        flex: 1,
                                        backgroundColor: "#1e1e1e",
                                        justifyContent: "center",
                                        alignItems: "center",
                                }}
                        >
                                <ActivityIndicator color="#ef2f62" size="large" />
                        </View>
                );
        }

        const showRootPlayer =
                rootRouteName !== null &&
                !ROOT_PLAYER_HIDDEN_ROUTES.has(rootRouteName);
        const showRootNav =
                rootRouteName === "Profile" || rootRouteName === "ProfilePublic";

        const openRootTab = (key) => {
                navigationRef.current?.navigate("Main", { screen: key });
        };

        return (
                <NavigationContainer
                        ref={navigationRef}
                        theme={navigationTheme}
                        onReady={syncRootRoute}
                        onStateChange={syncRootRoute}
                >
                        <View style={{ flex: 1 }}>
                                <Stack.Navigator screenOptions={{ headerShown: false }}>
                                        {user ? (
                                                <>
                                                        <Stack.Screen name="Main" component={MainTabs} />
                                                        <Stack.Screen name="Profile" component={ProfileScreen} />
                                                        <Stack.Screen
                                                                name="ProfilePublic"
                                                                component={ProfilePublicScreen}
                                                        />
                                                        <Stack.Screen
                                                                name="FollowList"
                                                                component={FollowListScreen}
                                                        />
                                                        <Stack.Screen
                                                                name="CreateRoom"
                                                                component={CreateRoomScreen}
                                                        />
                                                        <Stack.Screen
                                                                name="RoomDetail"
                                                                component={RoomDetailScreen}
                                                        />
                                                        <Stack.Screen name="Mood" component={MoodScreen} />
                                                </>
                                        ) : (
                                                <>
                                                        <Stack.Screen name="Landing" component={Landing} />
                                                        <Stack.Screen name="Login" component={Login} />
                                                        <Stack.Screen name="Register" component={Register} />
                                                </>
                                        )}
                                </Stack.Navigator>

                                {showRootPlayer ? (
                                        <RootPlayer includeSafeArea={!showRootNav} />
                                ) : null}
                                {showRootNav ? <RootBottomNav onSelect={openRootTab} /> : null}
                                <ExpandedPlayer navigationRef={navigationRef} />
                        </View>
                </NavigationContainer>
        );
}

export default function App() {
        const motor = useMemo(() => createAudioMotor(), []);

        return (
                <GestureHandlerRootView style={{ flex: 1 }}>
                        <SafeAreaProvider>
                                <BottomSheetModalProvider>
                                        <AuthProvider>
                                                <PlayerProvider motor={motor}>
                                                        <NotificationsProvider>
                                                                <RootNavigator />
                                                                <PortalHost />
                                                                <Toaster
                                                                        topInset={initialWindowMetrics?.insets.top ?? 0}
                                                                        onShow={handleToastShow}
                                                                />
                                                        </NotificationsProvider>
                                                </PlayerProvider>
                                        </AuthProvider>
                                </BottomSheetModalProvider>
                        </SafeAreaProvider>
                </GestureHandlerRootView>
        );
}