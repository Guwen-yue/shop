const router = require("express").Router();
const ctrl = require("../controllers/categoryController");

router.get("/category/list", ctrl.getCategoryList);

module.exports = router;
