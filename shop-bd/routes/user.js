const router = require("express").Router();
const auth = require("../middleware/auth");
const ctrl = require("../controllers/userController");

router.get("/user/info", auth, ctrl.getUserInfo);

module.exports = router;
