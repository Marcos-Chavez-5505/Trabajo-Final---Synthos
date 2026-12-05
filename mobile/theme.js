// Tema de React Native. NO contiene valores propios: todo se lee de
// shared/src/tokens/tokens.js (la misma fuente que genera frontend/src/styles/tokens.css).
// Acá solo se decide qué nombre recibe cada token en mobile y se convierte
// '16px' -> 16, que es lo que React Native necesita.
//
// Import profundo: shared/package.json no define "exports", así que se puede
// importar el archivo directamente sin cargar src/index.js (socket.io, hooks).
import { getToken } from "@synthos/shared/src/tokens/tokens.js";

const str = (name) => {
	const value = getToken(name);
	if (value === undefined) throw new Error(`Token no definido en tokens.js: ${name}`);
	return value;
};
const num = (name) => parseFloat(str(name)); // '16px' -> 16, '0.7' -> 0.7

// ── Colores ────────────────────────────────────────────────────────────────
export const colors = {
	// Paleta base
	red: str("--ds-red"),
	salmon: str("--ds-salmon"),
	lighter: str("--ds-lighter"),
	pink: str("--ds-pink"),
	light: str("--ds-light"),
	shadow: str("--ds-shadow"),
	plaster: str("--ds-plaster"),
	volume: str("--ds-volume"),
	wall: str("--ds-wall"),
	surface: str("--ds-surface"),
	surfaceLight: str("--ds-surface-light"),
	lighterMuted: str("--ds-lighter-muted"),
	lightMuted: str("--ds-light-muted"),
	fucsia: str("--ds-fucsia"),
	yellow: str("--ds-yellow"),
	placeholder: str("--ds-placeholder"),
	warning: str("--ds-warning"),

	// Alias semánticos (mismo criterio que el puente shadcn de frontend/src/index.css)
	background: str("--ds-surface"),
	textPrimary: str("--ds-lighter"),
	textMuted: str("--ds-light-muted"),
	border: str("--ds-volume"),
	primary: str("--ds-fucsia"),
	danger: str("--ds-red"),
	dangerBg: str("--ds-danger-bg"),
	scrim: str("--ds-scrim"),
	scrimDark: str("--ds-scrim-dark"),
};

// Convierte un token hex a rgba con alpha. Para degradados hay que usar
// `withAlpha`: `#RRGGBBAA` no se interpreta como un color transparente en
// expo-linear-gradient y el degradado termina pareciendo sólido.
export const withAlpha = (hex, alpha) => {
	const [red, green, blue] = hex
		.replace("#", "")
		.match(/.{2}/g)
		.map((channel) => parseInt(channel, 16));

	return `rgba(${red},${green},${blue},${alpha})`;
};

// Mezcla opaca de dos colores: `ratio` es la proporción de `overlay`. Sirve
// para "apagar" un color sólido (ej. un botón deshabilitado) sin aplicar
// opacidad al componente, que dejaría ver el fondo a través.
export const mix = (base, overlay, ratio) => {
	const channels = (hex) =>
		hex
			.replace("#", "")
			.match(/.{2}/g)
			.map((channel) => parseInt(channel, 16));
	const from = channels(base);
	const to = channels(overlay);

	return `#${to
		.map((channel, index) =>
			Math.round(from[index] + (channel - from[index]) * ratio)
				.toString(16)
				.padStart(2, "0"),
		)
		.join("")}`;
};

// ── Barra de navegación del sistema (Android) ──────────────────────────────
// `expo-navigation-bar` nombra el estilo por el color del CONTENIDO, no por el
// del fondo: 'light' = íconos claros (se leen sobre fondo oscuro), 'dark' =
// íconos oscuros. Se deriva del mismo token que pinta la barra para que el par
// fondo/íconos no se pueda desincronizar y no haga falta fijar colores.
const relativeLuminance = (hex) => {
	const [r, g, b] = hex
		.replace("#", "")
		.match(/.{2}/g)
		.map((channel) => {
			const value = parseInt(channel, 16) / 255;
			return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
		});

	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const navigationBarStyle =
	relativeLuminance(colors.surfaceLight) < 0.5 ? "light" : "dark";

// ── Tipografía ─────────────────────────────────────────────────────────────
// clave mobile -> sufijo del token (el token web se llama "regluar", con typo)
const TYPE_SCALE = {
	tiny: "tiny",
	medium: "medium",
	regular: "regluar",
	button: "button",
	large: "large",
	header4: "header4",
	header3: "header3",
	header2: "header2",
	header1: "header1",
};
const fromScale = (prefix) =>
	Object.fromEntries(
		Object.entries(TYPE_SCALE).map(([key, suffix]) => [key, num(`${prefix}${suffix}`)]),
	);

export const fontSize = fromScale("--ds-size-");
export const lineHeight = fromScale("--ds-lh-");

export const fontWeight = {
	regular: str("--ds-weight-regular"),
	medium: str("--ds-weight-medium"),
	bold: str("--ds-weight-bold"),
};

export const fontFamily = {
	// React Native no admite listas de fallback: se toma solo la primera familia.
	base: str("--ds-font").split(",")[0].trim(),
};

// ── Espaciado, formas y opacidad ───────────────────────────────────────────
export const spacing = {
	xs: num("--ds-space-xs"),
	sm: num("--ds-space-sm"),
	md: num("--ds-space-md"),
	lg: num("--ds-space-lg"),
	xl: num("--ds-space-xl"),
	xxl: num("--ds-space-xxl"),
};

export const radius = {
	card: num("--ds-radius-card"),
	sm: num("--ds-radius-sm"),
	md: num("--ds-radius-md"),
	lg: num("--ds-radius-lg"),
	xl: num("--ds-radius-xl"),
	"2xl": num("--ds-radius-2xl"),
	full: num("--ds-radius-full"),
};

export const borderWidth = {
	sm: num("--ds-border-width-sm"),
	md: num("--ds-border-width-md"),
	lg: num("--ds-border-width-lg"),
};

export const opacity = {
	subtle: num("--ds-opacity-subtle"),
	muted: num("--ds-opacity-muted"),
	disabled: num("--ds-opacity-disabled"),
};

// ── Tamaños de componentes ─────────────────────────────────────────────────
export const sizes = {
	buttonHeight: num("--ds-height-button"),
	buttonPaddingY: num("--ds-button-padding-y"),
	cardMaxWidth: num("--ds-width-card-max"),
	avatar: num("--ds-size-avatar"),
	navIndicatorWidth: num("--ds-width-nav-indicator"),
	navIndicatorHeight: num("--ds-height-nav-indicator"),
	navIcon: num("--ds-size-nav-icon"),
	mediaCard: num("--ds-size-media-card"),
	miniMediaCard: num("--ds-size-mini-media-card"),
	mediaCardPlay: num("--ds-size-media-card-play"),
};

// ── Tarjeta de sala ────────────────────────────────────────────────────────
// Medidas propias de RoomCard (bloque "Tarjeta de sala" de tokens.js). Viven
// acá para que el componente no tenga literales.
export const roomCard = {
	padding: num("--ds-room-card-padding"),
	chipHeight: num("--ds-room-card-chip-height"),
	chipIcon: num("--ds-room-card-chip-icon"),
	dot: num("--ds-room-card-dot"),
	guest: num("--ds-room-card-guest"),
	guestOverlap: num("--ds-room-card-guest-overlap"),
	host: num("--ds-room-card-host"),
	badge: num("--ds-room-card-badge"),
	crown: num("--ds-room-card-crown"),
	heart: num("--ds-room-card-heart"),
	heartMin: num("--ds-room-card-heart-min"),
	heartGap: num("--ds-room-card-heart-gap"),
};

// ── Sombras ────────────────────────────────────────────────────────────────
export const shadows = {
	elevation1: {
		shadowColor: str("--ds-wall"),
		shadowOffset: { width: 0, height: num("--ds-elevation-1-y") },
		shadowOpacity: num("--ds-elevation-1-opacity"),
		shadowRadius: num("--ds-elevation-1-blur"),
		elevation: num("--ds-elevation-1-android"),
	},
};

// ── Presets de tipografía ──────────────────────────────────────────────────
// Equivalen a las clases de frontend/src/styles/utilities.css (.Header3,
// .TextMedium, .Button, ...): misma combinación de tamaño, interlineado y
// peso. Se usan con spread: { ...text.header3, color: colors.textPrimary }
const preset = (key, weight) => ({
	fontFamily: fontFamily.base,
	fontSize: fontSize[key],
	lineHeight: lineHeight[key],
	fontWeight: fontWeight[weight],
});

export const text = {
	button: preset("button", "medium"), //   .Button
	regular: preset("regular", "regular"), // .TextRegluar
	large: preset("large", "regular"), //    .TextLarge
	medium: preset("medium", "regular"), //  .TextMedium
	tiny: preset("tiny", "regular"), //      .TextTiny
	header4: preset("header4", "bold"), //   .Header4
	header3: preset("header3", "bold"), //   .Header3
	header2: preset("header2", "bold"), //   .Header2
	header1: preset("header1", "bold"), //   .Header1
};