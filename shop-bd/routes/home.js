const router = require("express").Router();
const ctrl = require("../controllers/homeController");

router.get("/page/detail", ctrl.getHomeData);

module.exports = router;
