import {
	HeadphonesIcon,
	HomeIcon,
	PlaylistIcon,
	SearchIcon,
} from "../components/icons";
import BottomNav from "../components/layout/BottomNav/BottomNav";

const ROOT_TAB_ITEMS = [
	{ key: "Home", label: "Home", Icon: HomeIcon },
	{ key: "Rooms", label: "Salas", Icon: HeadphonesIcon },
	{ key: "Search", label: "Buscar", Icon: SearchIcon },
	{ key: "Playlists", label: "Playlists", Icon: PlaylistIcon },
];

/**
 * Bottom nav de las pantallas de perfil.
 *
 * Es el mismo BottomNav de las tabs, pero vive en el shell raíz para que se vea
 * sobre `Profile` y `ProfilePublic`, que están fuera de `MainTabs`. No marca
 * ninguna tab como activa: el perfil no es una tab.
 *
 * @param {object} props
 * @param {(key: string) => void} props.onSelect
 */
export default function RootBottomNav({ onSelect }) {
	return (
		<BottomNav
			items={ROOT_TAB_ITEMS}
			selectedKey={null}
			onSelect={onSelect}
		/>
	);
}
