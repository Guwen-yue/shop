const router = require("express").Router();
const auth = require("../middleware/auth");
const ctrl = require("../controllers/orderController");

router.get("/checkout/order", auth, ctrl.checkOrder);
router.post("/checkout/submit", auth, ctrl.submitOrder);
router.get("/order/list", auth, ctrl.getOrderList);

module.exports = router;
