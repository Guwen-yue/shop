const { query } = require("../db");
const { success, fail } = require("../utils/response");

const fallbackImage = "/img/product.jpg";
const fallbackCategories = [
  {
    category_id: "6",
    name: "手机",
    image: { external_url: fallbackImage },
  },
  {
    category_id: "7",
    name: "耳机",
    image: { external_url: fallbackImage },
  },
  {
    category_id: "8",
    name: "充电器",
    image: { external_url: fallbackImage },
  },
];

exports.getCategoryList = async (req, res) => {
  try {
    const all = await query("SELECT * FROM categories ORDER BY sort_order");

    const parents = all.rows.filter((c) => c.parent_id === 0);
    const children = all.rows.filter((c) => c.parent_id !== 0);

    const list = parents.map((p) => ({
      category_id: String(p.id),
      name: p.name,
      image: { external_url: p.image_url || fallbackImage },
      children: children
        .filter((c) => c.parent_id === p.id)
        .map((c) => ({
          category_id: String(c.id),
          name: c.name,
          image: { external_url: c.image_url || fallbackImage },
        })),
    }));

    const normalizedList = list.map((item) => ({
      ...item,
      children: item.children.length > 0 ? item.children : fallbackCategories,
    }));

    success(res, { list: normalizedList });
  } catch (err) {
    console.error("获取分类失败:", err);
    fail(res, "获取分类失败");
  }
};
