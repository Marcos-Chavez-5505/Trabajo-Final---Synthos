// En web se usa el portapapeles del navegador para no cargar expo-clipboard
// ni expo-modules-core en el bundle.
export async function copyText(text) {
	if (!navigator.clipboard?.writeText) return false;

	try {
		await navigator.clipboard.writeText(text);
		return true;
	} catch {
		return false;
	}
}
