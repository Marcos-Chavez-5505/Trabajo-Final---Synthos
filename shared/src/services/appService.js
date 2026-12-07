import { getApiBaseUrl } from "./api.js";

// URL de descarga del APK. GET /api/app/apk responde 302 al artefacto del
// ultimo build de Android, asi que la descarga la hace el navegador con un
// <a href>: un fetch fallaria por CORS al seguir el redirect fuera del origen.
export function getApkDownloadUrl() {
	return `${getApiBaseUrl()}/app/apk`;
}
