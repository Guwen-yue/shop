const router = require("express").Router();
const ctrl = require("../controllers/productController");

router.get("/goods/list", ctrl.getGoodsList);
router.get("/goods/detail", ctrl.getGoodsDetail);
router.get("/comment/listRows", ctrl.getComments);

module.exports = router;
