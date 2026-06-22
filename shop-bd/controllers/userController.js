const { query } = require("../db");
const { success, fail } = require("../utils/response");

exports.getUserInfo = async (req, res) => {
  try {
    const result = await query(
      "SELECT id, mobile, nickname, avatar_url, balance, points FROM users WHERE id = $1",
      [req.user.userId],
    );

    if (result.rows.length === 0) {
      return fail(res, "用户不存在");
    }

    const user = result.rows[0];
    success(res, {
      userInfo: {
        id: user.id,
        mobile: user.mobile,
        nickname: user.nickname,
        avatar_url: user.avatar_url,
        pay_money: user.balance,
        points: user.points,
      },
    });
  } catch (err) {
    console.error("获取用户信息失败:", err);
    fail(res, "获取用户信息失败");
  }
};
