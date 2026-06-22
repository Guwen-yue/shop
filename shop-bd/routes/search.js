const router = require("express").Router();
const auth = require("../middleware/auth");
const ctrl = require("../controllers/searchController");

// 获取搜索历史（需要登录）
router.get("/search/history", auth, ctrl.getHistory);

// 添加搜索历史（需要登录）
router.post("/search/history", auth, ctrl.addHistory);

// 清空搜索历史（需要登录）
router.delete("/search/history", auth, ctrl.clearHistory);

module.exports = router;
