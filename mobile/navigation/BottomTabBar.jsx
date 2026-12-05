import { View } from "react-native";
import { StackActions } from "@react-navigation/native";
import { colors } from "../theme";
import BottomNav from "../components/layout/BottomNav/BottomNav";
import MiniPlayerBar from "../components/layout/MiniPlayerBar/MiniPlayerBar";

// Notificaciones se abre desde el TopBar: la ruta sigue en el navigator pero no
// se muestra como pestaña.
const HIDDEN_TABS = new Set(["Notifications"]);

const CATALOG_SCREENS = new Set(["Albums", "Artists"]);

export default function BottomTabBar({ state, descriptors, navigation }) {
	const items = state.routes
		.filter((route) => !HIDDEN_TABS.has(route.name))
		.map((route) => {
			const { options } = descriptors[route.key];
			return {
				key: route.key,
				label: options.tabBarLabel ?? options.title ?? route.name,
				Icon: options.tabBarIcon,
			};
		});

	const searchStack = state.routes.find((r) => r.name === "Search")?.state;
	const inCatalog =
		state.routes[state.index]?.name === "Search" &&
		(searchStack?.routes ?? [])
			.slice(0, (searchStack?.index ?? 0) + 1)
			.some((r) => CATALOG_SCREENS.has(r.name));

	const onSelect = (key) => {
		const route = state.routes.find((r) => r.key === key);
		const event = navigation.emit({
			type: "tabPress",
			target: route.key,
			canPreventDefault: true,
			// El native stack ya hace popToTop solo al recibir tabPress. Lo
			// desactivamos para que no compita con la navegación explícita.
			data: { behavior: { popToTop: false } },
		});
		if (event.defaultPrevented) return;

		if (route.name === "Search") {
			const nested = state.routes.find((r) => r.name === "Search")?.state;
			// Desde cualquier otro origen (otro tab, SearchHome,
			// detalles...) se vuelve a la búsqueda global. `navigate` sin params
			// limpia el `screen` que dejaron las pills; el popToTop apunta al
			// stack anidado (misma acción que popToTopOnBlur).
			navigation.navigate("Search");
			if (nested?.type === "stack" && nested.key && (nested.index ?? 0) > 0) {
				navigation.dispatch({
					...StackActions.popToTop(),
					target: nested.key,
				});
			}
			return;
		}
		navigation.navigate(route.name);
	};

	return (
		<View style={{ backgroundColor: colors.surface }}>
			<MiniPlayerBar />
			<BottomNav
				items={items}
				selectedKey={inCatalog ? null : state.routes[state.index].key}
				onSelect={onSelect}
			/>
		</View>
	);
}