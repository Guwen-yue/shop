const { query, pool } = require("../db");
const { success, fail } = require("../utils/response");
const { v4: uuidv4 } = require("uuid");

const fallbackImage = "/img/product.jpg";

function normalizeOrderStatus(status) {
  if (status === 0) {
    return {
      order_status: 10,
      pay_status: 10,
      delivery_status: 10,
      state_text: "待支付",
    };
  }
  if (status === 1) {
    return {
      order_status: 10,
      pay_status: 20,
      delivery_status: 10,
      state_text: "待发货",
    };
  }
  if (status === 2) {
    return {
      order_status: 10,
      pay_status: 20,
      delivery_status: 20,
      state_text: "待收货",
    };
  }
  if (status === 3) {
    return {
      order_status: 30,
      pay_status: 20,
      delivery_status: 30,
      state_text: "待评价",
    };
  }
  return {
    order_status: status,
    pay_status: 20,
    delivery_status: 30,
    state_text: "已完成",
  };
}

exports.checkOrder = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { mode, cartIds, goodsId, goodsSkuId, goodsNum } = req.query;

    let goodsList = [];

    if (mode === "cart" && cartIds) {
      const ids = cartIds.split(",");
      const placeholders = ids.map((_, i) => `$${i + 2}`).join(",");
      const result = await query(
        `SELECT c.goods_id, c.goods_num as total_num, c.goods_sku_id,
                g.goods_name, g.goods_image, g.goods_price_min,
                (c.goods_num * g.goods_price_min) as total_pay_price
         FROM cart c LEFT JOIN goods g ON c.goods_id = g.id
         WHERE c.user_id = $1 AND c.id IN (${placeholders})`,
        [userId, ...ids],
      );
      goodsList = result.rows;
    } else if (mode === "buyNow" && goodsId) {
      const result = await query(
        `SELECT g.id as goods_id, $2::int as total_num, $3 as goods_sku_id,
                g.goods_name, g.goods_image, g.goods_price_min,
                ($2::int * g.goods_price_min) as total_pay_price
         FROM goods g WHERE g.id = $1`,
        [goodsId, parseInt(goodsNum) || 1, goodsSkuId],
      );
      goodsList = result.rows;
    }

    const orderTotalNum = goodsList.reduce((sum, g) => sum + parseInt(g.total_num), 0);
    const orderTotalPrice = goodsList
      .reduce((sum, g) => sum + parseFloat(g.total_pay_price), 0)
      .toFixed(2);

    const userResult = await query("SELECT balance FROM users WHERE id = $1", [userId]);
    const balance = userResult.rows[0]?.balance || 0;

    success(res, {
      order: {
        goodsList: goodsList.map((g) => ({
          goods_id: String(g.goods_id),
          goods_name: g.goods_name,
          goods_image: g.goods_image || fallbackImage,
          total_num: parseInt(g.total_num),
          total_pay_price: parseFloat(g.total_pay_price).toFixed(2),
        })),
        orderTotalNum,
        orderTotalPrice,
      },
      personal: { balance: parseFloat(balance).toFixed(2) },
    });
  } catch (err) {
    console.error("订单确认失败:", err);
    fail(res, "订单确认失败");
  }
};

exports.submitOrder = async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const userId = req.user.userId;
    const { mode, cartIds, goodsId, goodsSkuId, goodsNum, remark = "" } = req.body;

    let goodsList = [];

    if (mode === "cart" && cartIds) {
      const ids = Array.isArray(cartIds) ? cartIds : cartIds.split(",");
      const placeholders = ids.map((_, i) => `$${i + 2}`).join(",");
      const result = await client.query(
        `SELECT c.goods_id, c.goods_num, c.goods_sku_id,
                g.goods_name, g.goods_image, g.goods_price_min
         FROM cart c LEFT JOIN goods g ON c.goods_id = g.id
         WHERE c.user_id = $1 AND c.id IN (${placeholders})`,
        [userId, ...ids],
      );
      goodsList = result.rows;
    } else if (mode === "buyNow" && goodsId) {
      const result = await client.query(
        "SELECT id as goods_id, goods_name, goods_image, goods_price_min FROM goods WHERE id = $1",
        [goodsId],
      );
      if (result.rows.length > 0) {
        goodsList = [{
          ...result.rows[0],
          goods_num: parseInt(goodsNum) || 1,
          goods_sku_id: goodsSkuId,
        }];
      }
    }

    if (goodsList.length === 0) {
      await client.query("ROLLBACK");
      return fail(res, "商品信息异常");
    }

    const totalPrice = goodsList.reduce((sum, g) => sum + g.goods_price_min * g.goods_num, 0);
    const totalNum = goodsList.reduce((sum, g) => sum + g.goods_num, 0);

    const addrResult = await client.query(
      "SELECT id FROM addresses WHERE user_id = $1 ORDER BY is_default DESC LIMIT 1",
      [userId],
    );
    const addressId = addrResult.rows[0]?.id || null;

    const orderNo = `ORD${Date.now()}${uuidv4().slice(0, 6).toUpperCase()}`;
    const orderResult = await client.query(
      `INSERT INTO orders (order_no, user_id, total_price, total_num, order_status, pay_type, delivery, remark, address_id)
       VALUES ($1, $2, $3, $4, 1, 10, 10, $5, $6) RETURNING id`,
      [orderNo, userId, totalPrice, totalNum, remark, addressId],
    );
    const orderId = orderResult.rows[0].id;

    for (const g of goodsList) {
      await client.query(
        `INSERT INTO order_items (order_id, goods_id, goods_name, goods_image, goods_price, goods_num, total_price)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [orderId, g.goods_id, g.goods_name, g.goods_image || fallbackImage, g.goods_price_min, g.goods_num, g.goods_price_min * g.goods_num],
      );
    }

    if (mode === "cart" && cartIds) {
      const ids = Array.isArray(cartIds) ? cartIds : cartIds.split(",");
      const placeholders = ids.map((_, i) => `$${i + 2}`).join(",");
      await client.query(
        `DELETE FROM cart WHERE user_id = $1 AND id IN (${placeholders})`,
        [userId, ...ids],
      );
    }

    await client.query("COMMIT");
    success(res, { orderId, orderNo });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("提交订单失败:", err);
    fail(res, "提交订单失败");
  } finally {
    client.release();
  }
};

exports.getOrderList = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { dataType = "all", page = 1 } = req.query;
    const pageSize = 10;
    const offset = (page - 1) * pageSize;

    let where = "WHERE o.user_id = $1";
    const params = [userId];
    let idx = 2;

    if (dataType === "payment") where += " AND o.order_status = 0";
    else if (dataType === "delivery") where += " AND o.order_status = 1";
    else if (dataType === "received") where += " AND o.order_status = 2";
    else if (dataType === "comment") where += " AND o.order_status = 3";

    const countResult = await query(`SELECT COUNT(*) FROM orders o ${where}`, params);
    const total = parseInt(countResult.rows[0].count);

    params.push(pageSize, offset);
    const result = await query(
      `SELECT o.id as order_id, o.order_no, o.total_price, o.total_num,
              o.order_status, o.created_at as create_time
       FROM orders o ${where}
       ORDER BY o.created_at DESC LIMIT $${idx++} OFFSET $${idx++}`,
      params,
    );

    const orders = [];
    for (const order of result.rows) {
      const items = await query(
        "SELECT goods_id, goods_name, goods_image, goods_price, goods_num, total_price FROM order_items WHERE order_id = $1",
        [order.order_id],
      );
      const statusFields = normalizeOrderStatus(order.order_status);
      orders.push({
        order_id: String(order.order_id),
        order_no: order.order_no,
        create_time: order.create_time,
        total_price: parseFloat(order.total_price).toFixed(2),
        total_num: order.total_num,
        ...statusFields,
        goods: items.rows.map((g) => ({
          ...g,
          goods_id: String(g.goods_id),
          goods_image: g.goods_image || fallbackImage,
          total_num: g.goods_num,
          total_pay_price: parseFloat(g.total_price).toFixed(2),
        })),
      });
    }

    success(res, {
      list: {
        data: orders,
        current_page: parseInt(page),
        last_page: Math.ceil(total / pageSize),
        total,
      },
    });
  } catch (err) {
    console.error("获取订单列表失败:", err);
    fail(res, "获取订单列表失败");
  }
};
