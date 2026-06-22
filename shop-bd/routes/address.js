const router = require("express").Router();
const auth = require("../middleware/auth");
const ctrl = require("../controllers/addressController");

router.get("/address/list", auth, ctrl.getAddressList);

module.exports = router;
