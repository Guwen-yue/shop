const { query } = require("../db");
const { success, fail } = require("../utils/response");

/**
 * 获取搜索历史列表
 * GET /api/search/history
 */
exports.getHistory = async (req, res) => {
  try {
    const userId = req.user.userId;
    const result = await query(
      "SELECT DISTINCT keyword, MAX(created_at) as created_at FROM search_history WHERE user_id = $1 GROUP BY keyword ORDER BY created_at DESC LIMIT 10",
      [userId]
    );
    success(res, result.rows);
  } catch (err) {
    console.error("获取搜索历史失败:", err);
    fail(res, "获取搜索历史失败");
  }
};

/**
 * 添加搜索历史
 * POST /api/search/history
 */
exports.addHistory = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { keyword } = req.body;

    if (!keyword || !keyword.trim()) {
      return fail(res, "搜索关键词不能为空");
    }

    const trimmedKeyword = keyword.trim();

    // 先删除已有的相同关键词（避免重复）
    await query(
      "DELETE FROM search_history WHERE user_id = $1 AND keyword = $2",
      [userId, trimmedKeyword]
    );

    // 插入新的搜索记录
    await query(
      "INSERT INTO search_history (user_id, keyword) VALUES ($1, $2)",
      [userId, trimmedKeyword]
    );

    // 只保留最近 10 条记录
    await query(
      `DELETE FROM search_history WHERE user_id = $1 AND id NOT IN (
        SELECT id FROM search_history WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10
      )`,
      [userId]
    );

    success(res, null, "添加成功");
  } catch (err) {
    console.error("添加搜索历史失败:", err);
    fail(res, "添加搜索历史失败");
  }
};

/**
 * 清空搜索历史
 * DELETE /api/search/history
 */
exports.clearHistory = async (req, res) => {
  try {
    const userId = req.user.userId;
    await query("DELETE FROM search_history WHERE user_id = $1", [userId]);
    success(res, null, "清空成功");
  } catch (err) {
    console.error("清空搜索历史失败:", err);
    fail(res, "清空搜索历史失败");
  }
};
