const fs = require("node:fs");
const path = require("node:path");
const { execFile } = require("node:child_process");
const { promisify } = require("node:util");

const execFileAsync = promisify(execFile);

// `eas build:list` resuelve el proyecto por el app.json del cwd, así que el
// comando se ejecuta desde mobile/. La variable permite apuntar a otra ruta
// (por ejemplo, una imagen Docker que no copia mobile/).
const PROJECT_DIR =
	process.env.SYNTHOS_EAS_PROJECT_DIR ||
	path.resolve(__dirname, "../../../mobile");

const LOCAL_EAS = path.resolve(
	__dirname,
	"../../../node_modules/.bin",
	process.platform === "win32" ? "eas.cmd" : "eas",
);

const EAS_TIMEOUT_MS = 120 * 1000;
const CACHE_TTL_MS = 5 * 60 * 1000;

let cache = { apkUrl: null, expiresAt: 0 };
let pendingRequest = null;

function redact(value, token) {
	const text = String(value ?? "");

	return token ? text.split(token).join("[REDACTED]") : text;
}

function easInvocation() {
	if (fs.existsSync(LOCAL_EAS)) {
		return { file: LOCAL_EAS, args: [] };
	}

	return {
		file: "npx",
		args: ["--yes", "eas-cli@latest"],
	};
}

function quoteForCmd(arg) {
	return /\s/.test(arg) ? `"${arg}"` : arg;
}

function runEas(args, options) {
	const { file, args: prefix } = easInvocation();
	const fullArgs = [...prefix, ...args];

	// En Windows los .cmd (npx.cmd, eas.cmd) no se pueden lanzar con execFile
	// directo: hay que pasar por cmd.exe.
	if (process.platform === "win32") {
		const commandLine = [file, ...fullArgs].map(quoteForCmd).join(" ");

		return execFileAsync(
			process.env.ComSpec || "cmd.exe",
			["/d", "/s", "/c", commandLine],
			options,
		);
	}

	return execFileAsync(file, fullArgs, options);
}

async function fetchLatestApkUrl() {
	const token = (process.env.SYNTHOS_DOWNLOAD_TOKEN || "").trim();

	if (!token) {
		console.error(
			"[EAS] EXPO_TOKEN inválido o ausente: falta SYNTHOS_DOWNLOAD_TOKEN.",
		);
		throw new Error("No se pudo autenticar con EAS.");
	}

	let stdout;

	try {
		const result = await runEas(
			[
				"build:list",
				"--platform",
				"android",
				"--status",
				"finished",
				"--limit",
				"1",
				"--json",
			],
			{
				cwd: PROJECT_DIR,
				env: { ...process.env, EXPO_TOKEN: token },
				timeout: EAS_TIMEOUT_MS,
				maxBuffer: 10 * 1024 * 1024,
				windowsHide: true,
			},
		);

		stdout = result.stdout;
	} catch (error) {
		const stderr = redact(error.stderr, token).trim();
		const message = redact(error.message, token);

		console.error(
			"[EAS] Error al consultar builds. EXPO_TOKEN inválido o ausente.",
			stderr || message,
		);
		throw new Error("No se pudo consultar EAS.");
	}

	let builds;

	try {
		builds = JSON.parse(stdout);
	} catch (error) {
		console.error("[EAS] Salida no-JSON:", redact(stdout, token));
		throw new Error("EAS devolvió una respuesta inválida.");
	}

	if (!Array.isArray(builds) || builds.length === 0) {
		return null;
	}

	const latest = builds[0];

	return (
		latest?.artifacts?.android?.buildUrl ??
		latest?.artifacts?.buildUrl ??
		null
	);
}

async function getLatestApkUrl() {
	if (Date.now() < cache.expiresAt) {
		return cache.apkUrl;
	}

	if (pendingRequest) {
		return pendingRequest;
	}

	pendingRequest = fetchLatestApkUrl()
		.then((apkUrl) => {
			cache = { apkUrl, expiresAt: Date.now() + CACHE_TTL_MS };

			return apkUrl;
		})
		.finally(() => {
			pendingRequest = null;
		});

	return pendingRequest;
}

module.exports = { getLatestApkUrl };
