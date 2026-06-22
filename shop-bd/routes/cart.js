const router = require("express").Router();
const auth = require("../middleware/auth");
const ctrl = require("../controllers/cartController");

router.post("/cart/add", auth, ctrl.addCart);
router.get("/cart/list", auth, ctrl.getCartList);
router.post("/cart/update", auth, ctrl.updateCart);
router.post("/cart/clear", auth, ctrl.clearCart);

module.exports = router;
