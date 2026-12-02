// Portapapeles en nativo. La importación es dinámica para que expo-clipboard
// (y con él expo-modules-core) no se evalúe al iniciar la app: si el runtime
// todavía no tiene el módulo, el error queda acotado al toque del usuario.
// En web se resuelve `clipboard.web.js`.
export async function copyText(text) {
	try {
		const { setStringAsync } = await import("expo-clipboard");

		return await setStringAsync(text);
	} catch {
		return false;
	}
}
