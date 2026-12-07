const easService = require("../services/eas.service");
const { httpError } = require("../utils/errors");

async function downloadApk(req, res, next) {
	try {
		const apkUrl = await easService.getLatestApkUrl();

		if (!apkUrl) {
			throw httpError(404, "No hay builds disponibles.", "APK_NOT_FOUND");
		}

		res.redirect(302, apkUrl);
	} catch (error) {
		if (error.httpStatus) {
			return next(error);
		}

		next(
			httpError(
				500,
				"No se pudo obtener el APK.",
				"APK_DOWNLOAD_UNAVAILABLE",
			),
		);
	}
}

module.exports = { downloadApk };
