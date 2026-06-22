const { query } = require("../db");
const { success, fail } = require("../utils/response");

exports.getAddressList = async (req, res) => {
  try {
    const userId = req.user.userId;

    const result = await query(
      `SELECT id as address_id, name, phone, province, city, region, detail
       FROM addresses WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC`,
      [userId],
    );

    const list = result.rows.map((r) => ({
      address_id: String(r.address_id),
      name: r.name,
      phone: r.phone,
      detail: r.detail,
      region: {
        province: r.province,
        city: r.city,
        region: r.region,
      },
    }));

    success(res, { list });
  } catch (err) {
    console.error("获取地址列表失败:", err);
    fail(res, "获取地址列表失败");
  }
};
