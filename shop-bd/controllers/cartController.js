const { query } = require("../db");
const { success, fail } = require("../utils/response");

const fallbackImage = "/img/product.jpg";

exports.addCart = async (req, res) => {
  try {
    const { goodsId, goodsNum = 1, goodsSkuId } = req.body;
    const userId = req.user.userId;

    const skuId = goodsSkuId || null;
    const existing = await query(
      `SELECT id, goods_num FROM cart
       WHERE user_id = $1 AND goods_id = $2 AND goods_sku_id IS NOT DISTINCT FROM $3`,
      [userId, goodsId, skuId],
    );

    if (existing.rows.length > 0) {
      await query(
        "UPDATE cart SET goods_num = goods_num + $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2",
        [goodsNum, existing.rows[0].id],
      );
    } else {
      await query(
        "INSERT INTO cart (user_id, goods_id, goods_sku_id, goods_num) VALUES ($1, $2, $3, $4)",
        [userId, goodsId, skuId, goodsNum],
      );
    }

    const countResult = await query(
      "SELECT COALESCE(SUM(goods_num), 0) as total FROM cart WHERE user_id = $1",
      [userId],
    );

    success(res, { cartTotal: parseInt(countResult.rows[0].total) });
  } catch (err) {
    console.error("添加购物车失败:", err);
    fail(res, "添加购物车失败");
  }
};

exports.getCartList = async (req, res) => {
  try {
    const userId = req.user.userId;

    const result = await query(
      `SELECT c.id, c.goods_id, c.goods_sku_id, c.goods_num,
              g.goods_name, g.goods_image, g.goods_price_min
       FROM cart c LEFT JOIN goods g ON c.goods_id = g.id
       WHERE c.user_id = $1 ORDER BY c.created_at DESC`,
      [userId],
    );

    const list = result.rows.map((r) => ({
      id: String(r.id),
      goods_id: String(r.goods_id),
      goods_sku_id: String(r.goods_sku_id || ""),
      goods_num: r.goods_num,
      goods: {
        goods_name: r.goods_name,
        goods_image: r.goods_image || fallbackImage,
        goods_price_min: r.goods_price_min,
      },
    }));

    success(res, { list });
  } catch (err) {
    console.error("获取购物车失败:", err);
    fail(res, "获取购物车失败");
  }
};

exports.updateCart = async (req, res) => {
  try {
    const { goodsId, goodsNum, goodsSkuId } = req.body;
    const userId = req.user.userId;

    await query(
      `UPDATE cart SET goods_num = $1, updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $2 AND goods_id = $3 AND goods_sku_id IS NOT DISTINCT FROM $4`,
      [goodsNum, userId, goodsId, goodsSkuId || null],
    );

    success(res, null);
  } catch (err) {
    console.error("更新购物车失败:", err);
    fail(res, "更新购物车失败");
  }
};

exports.clearCart = async (req, res) => {
  try {
    const { cartIds } = req.body;
    const userId = req.user.userId;
    const ids = Array.isArray(cartIds)
      ? cartIds
      : String(cartIds || "")
          .split(",")
          .filter(Boolean);

    if (ids.length === 0) {
      return fail(res, "请选择要删除的商品");
    }

    const placeholders = ids.map((_, i) => `$${i + 2}`).join(",");
    await query(
      `DELETE FROM cart WHERE user_id = $1 AND id IN (${placeholders})`,
      [userId, ...ids],
    );

    success(res, null);
  } catch (err) {
    console.error("删除购物车失败:", err);
    fail(res, "删除购物车失败");
  }
};
