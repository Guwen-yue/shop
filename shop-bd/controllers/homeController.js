const { query } = require("../db");
const { success, fail } = require("../utils/response");

const fallbackImage = "/img/product.jpg";

exports.getHomeData = async (req, res) => {
  try {
    const banners = await query(
      'SELECT id, image_url as "imgUrl", link_url as "linkUrl" FROM banners WHERE status = 1 ORDER BY sort_order',
    );

    const navs = await query(
      "SELECT id, name, image_url FROM categories WHERE parent_id = 0 ORDER BY sort_order LIMIT 5",
    );

    const goods = await query(
      "SELECT id as goods_id, goods_name, goods_image, goods_price_min, goods_price_max, goods_sales FROM goods WHERE status = 1 ORDER BY goods_sales DESC LIMIT 10",
    );

    const navList = navs.rows.map((item) => ({
      category_id: String(item.id),
      name: item.name,
      imgUrl: item.image_url || fallbackImage,
    }));

    const goodsList = goods.rows.map((item) => ({
      ...item,
      goods_id: String(item.goods_id),
      goods_image: item.goods_image || fallbackImage,
    }));

    success(res, {
      pageData: {
        items: {
          1: { data: banners.rows },
          3: { data: navList },
          6: { data: goodsList },
        },
      },
    });
  } catch (err) {
    console.error("获取首页数据失败:", err);
    fail(res, "获取首页数据失败");
  }
};
