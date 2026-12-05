import { useCallback, useEffect, useState } from "react";
import {
	ActivityIndicator,
	FlatList,
	Pressable,
	ScrollView,
	Text,
	View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useNavigation, useRoute } from "@react-navigation/native";
import { usePlaylistList, usePlaylistsPage } from "@synthos/shared";
import PlaylistCard from "../../components/cards/PlaylistCard/PlaylistCard";
import TopBar from "../../components/layout/TopBar/TopBar";
import { CloseIcon, PlaylistIcon } from "../../components/icons";
import { colors } from "../../theme";
import { showActionError, showSuccess } from "../../lib/toastMessages";
import PlaylistEditSheet from "../../components/playlists/PlaylistEditSheet/PlaylistEditSheet";
import PlaylistInvitations from "./PlaylistInvitations";
import { PLAYLISTS_STYLES as styles } from "./Playlists.styles";

const TABS = [
	{ key: "todos", label: "Todos" },
	{ key: "mis", label: "Mis playlists" },
	{ key: "colaborativas", label: "Colaborativas" },
	{ key: "invitaciones", label: "Invitaciones" },
];

export default function PlaylistsScreen() {
	const [retryVersion, setRetryVersion] = useState(0);
	const handleRetry = useCallback(() => setRetryVersion((prev) => prev + 1), []);

	return <PlaylistsScreenContent key={retryVersion} onRetry={handleRetry} />;
}

function PlaylistsScreenContent({ onRetry }) {
	const navigation = useNavigation();
	const { playlists, error, loading } = usePlaylistList();
	const { creating, setCreating, handleCreate } = usePlaylistsPage();
	const route = useRoute();
	const [selectedTab, setSelectedTab] = useState("todos");
	const [createSession, setCreateSession] = useState(0);
	const tab = route.params?.tab ?? selectedTab;

	useEffect(() => {
		if (error) showActionError(error, "playlists:load", { retry: onRetry });
	}, [error, onRetry]);

	function handleTabPress(key) {
		setSelectedTab(key);
		if (route.params?.tab) navigation.setParams({ tab: undefined });
	}

	const allPlaylists = playlists.filter(
		(playlist) => playlist.role === "creator" || playlist.role === "colaborator",
	);
	const mine = playlists.filter((playlist) => playlist.role === "creator");
	const collaborative = playlists.filter(
		(playlist) => playlist.isCollaborative && playlist.role !== "creator",
	);
	const shown =
		tab === "colaborativas" ? collaborative : tab === "mis" ? mine : allPlaylists;

	async function onSubmitCreate(values) {
		try {
			const created = await handleCreate(values);
			showSuccess("playlist:create");
			navigation.navigate("PlaylistDetail", { id: created.id });
			return true;
		} catch (cause) {
			showActionError(cause, "playlist:create");
			return false;
		}
	}

	function openCreate() {
		setCreateSession((prev) => prev + 1);
		setCreating(true);
	}

	const header = (
		<View style={styles.header}>
			<View style={styles.titleRow}>
				<Text style={styles.title}>Playlists</Text>
			</View>

			<ScrollView
				horizontal
				showsHorizontalScrollIndicator={false}
				style={styles.tabsScroll}
				contentContainerStyle={styles.tabs}
			>
				{TABS.map((item) => (
					<Pressable
						key={item.key}
						onPress={() => handleTabPress(item.key)}
						style={[styles.tab, tab === item.key && styles.tabActive]}
						accessibilityRole="button"
						accessibilityState={{ selected: tab === item.key }}
					>
						<Text style={[styles.tabText, tab === item.key && styles.tabTextActive]}>
							{item.label}
						</Text>
					</Pressable>
				))}
			</ScrollView>
		</View>
	);

	return (
		<View style={styles.container}>
			<TopBar style={styles.topBar} />

			{tab === "invitaciones" ? (
				<PlaylistInvitations header={header} />
			) : (
				<FlatList
					key={tab}
					data={loading ? [] : shown}
					style={styles.listFlex}
					ListHeaderComponent={header}
					ListEmptyComponent={
						loading ? (
							<View style={styles.state}>
								<ActivityIndicator color={colors.textMuted} />
								<Text style={styles.message}>Cargando tus playlists…</Text>
							</View>
						) : (
							<EmptyState tab={tab} error={Boolean(error)} />
						)
					}
					keyExtractor={(item) => String(item.id)}
					numColumns={2}
					columnWrapperStyle={styles.gridRow}
					contentContainerStyle={styles.list}
					showsVerticalScrollIndicator={false}
					renderItem={({ item }) => (
						<View style={styles.cardCell}>
							<PlaylistCard
								playlist={item}
								onPress={() =>
									navigation.navigate("PlaylistDetail", { id: item.id })
								}
							/>
						</View>
					)}
				/>
			)}

			{tab === "todos" || tab === "mis" ? (
				<Pressable
					onPress={openCreate}
					style={({ pressed }) => [
						styles.floatingCreateButton,
						pressed && styles.pressed,
					]}
					accessibilityRole="button"
					accessibilityLabel="Crear playlist"
				>
					<View style={styles.floatingCreateIcon}>
						<CloseIcon size={20} color={colors.textPrimary} />
					</View>
					<Text style={styles.floatingCreateButtonText}>Crear playlist</Text>
				</Pressable>
			) : null}

			<PlaylistEditSheet
				key={createSession}
				open={creating}
				onClose={() => setCreating(false)}
				onSave={onSubmitCreate}
				title="Nueva playlist"
				submitLabel="Crear"
				maxName={50}
			/>

			<StatusBar style="light" />
		</View>
	);
}

function EmptyState({ tab, error }) {
	const copy = error
		? {
				title: "Todavía no hay playlists para mostrar",
				body: "Probá de nuevo en un momento.",
			}
		: tab === "colaborativas"
			? {
					title: "No te compartieron ninguna playlist",
					body: "Cuando alguien te invite a una colaborativa, aparece acá.",
				}
			: {
					title: "Todavía no tenés playlists",
					body: "Creá la primera y empezá a guardar canciones.",
				};

	return (
		<View style={styles.state}>
			<PlaylistIcon size={40} color={colors.textMuted} />
			<Text style={styles.emptyTitle}>{copy.title}</Text>
			<Text style={styles.message}>{copy.body}</Text>
		</View>
	);
}
