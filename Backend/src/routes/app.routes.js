const router = require("express").Router();
const appController = require("../controller/app.controller");

router.get("/apk", appController.downloadApk);

module.exports = router;
