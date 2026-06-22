const { query } = require("../db");
const { success, fail } = require("../utils/response");

const fallbackImage = "/img/product.jpg";

exports.getGoodsList = async (req, res) => {
  try {
    const {
      categoryId,
      goodsName,
      page = 1,
      sortType = "default",
      sortOrder = "desc",
    } = req.query;
    const pageSize = 10;
    const offset = (page - 1) * pageSize;
    const orderDirection = sortOrder === "asc" ? "ASC" : "DESC";
    const orderMap = {
      default: "g.id ASC",
      sales: "g.goods_sales DESC",
      price: `g.goods_price_min ${orderDirection}, g.id ASC`,
    };
    const orderBy = orderMap[sortType] || orderMap.default;

    let where = "WHERE g.status = 1";
    const params = [];
    let idx = 1;

    if (categoryId) {
      where += ` AND g.category_id = $${idx++}`;
      params.push(parseInt(categoryId));
    }
    if (goodsName) {
      where += ` AND g.goods_name ILIKE $${idx++}`;
      params.push(`%${goodsName}%`);
    }

    const countResult = await query(`SELECT COUNT(*) FROM goods g ${where}`, params);
    const total = parseInt(countResult.rows[0].count);

    params.push(pageSize, offset);
    const result = await query(
      `SELECT g.id as goods_id, g.goods_name, g.goods_image,
              g.goods_price_min, g.goods_price_max, g.goods_sales
       FROM goods g ${where}
       ORDER BY ${orderBy}
       LIMIT $${idx++} OFFSET $${idx++}`,
      params,
    );

    const data = result.rows.map((item) => ({
      ...item,
      goods_id: String(item.goods_id),
      goods_image: item.goods_image || fallbackImage,
    }));

    success(res, {
      list: {
        data,
        current_page: parseInt(page),
        last_page: Math.ceil(total / pageSize),
        total,
      },
    });
  } catch (err) {
    console.error("获取商品列表失败:", err);
    fail(res, "获取商品列表失败");
  }
};

exports.getGoodsDetail = async (req, res) => {
  try {
    const { goodsId } = req.query;

    const goodsResult = await query("SELECT * FROM goods WHERE id = $1", [goodsId]);
    if (goodsResult.rows.length === 0) {
      return fail(res, "商品不存在");
    }
    const goods = goodsResult.rows[0];

    const images = await query(
      "SELECT image_url as external_url FROM goods_images WHERE goods_id = $1 ORDER BY sort_order",
      [goodsId],
    );

    const skus = await query(
      "SELECT id as goods_sku_id, sku_name, price, stock FROM goods_skus WHERE goods_id = $1",
      [goodsId],
    );

    const goodsImages = images.rows.length > 0
      ? images.rows
      : [{ external_url: goods.goods_image || fallbackImage }];
    const skuList = skus.rows.length > 0
      ? skus.rows
      : [{
          goods_sku_id: "",
          sku_name: "默认规格",
          price: goods.goods_price_min,
          stock: goods.stock_total,
        }];

    success(res, {
      detail: {
        goods_id: String(goods.id),
        goods_name: goods.goods_name,
        goods_image: goods.goods_image || fallbackImage,
        goods_price_min: goods.goods_price_min,
        goods_price_max: goods.goods_price_max,
        goods_sales: goods.goods_sales,
        stock_total: goods.stock_total,
        content: goods.content,
        goods_images: goodsImages,
        skuList,
      },
    });
  } catch (err) {
    console.error("获取商品详情失败:", err);
    fail(res, "获取商品详情失败");
  }
};

exports.getComments = async (req, res) => {
  try {
    const { goodsId, limit = 10 } = req.query;

    const countResult = await query(
      "SELECT COUNT(*) FROM comments WHERE goods_id = $1",
      [goodsId],
    );
    const total = parseInt(countResult.rows[0].count);

    const result = await query(
      `SELECT c.id as comment_id, c.content, c.score, c.created_at as create_time,
              u.nickname as nick_name, u.avatar_url
       FROM comments c LEFT JOIN users u ON c.user_id = u.id
       WHERE c.goods_id = $1 ORDER BY c.created_at DESC LIMIT $2`,
      [goodsId, parseInt(limit)],
    );

    const list = result.rows.map((r) => ({
      comment_id: String(r.comment_id),
      content: r.content,
      score: r.score,
      create_time: r.create_time,
      user: {
        nick_name: r.nick_name || "匿名用户",
        avatar_url: r.avatar_url || "",
      },
    }));

    success(res, { list, total });
  } catch (err) {
    console.error("获取评价失败:", err);
    fail(res, "获取评价失败");
  }
};
