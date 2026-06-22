import { rest } from "msw";

const BASE = "http://smart-shop.itheima.net/index.php?s=/api";

export const handlers = [
  rest.get(`${BASE}/page/detail`, (req, res, ctx) => {
    return res(
      ctx.json({
        status: 200,
        message: "ok",
        data: {
          pageData: {
            items: {
              1: { data: [{ id: 1, imgUrl: "/img/banner1.jpg" }] },
              3: { data: [{ imgUrl: "/img/nav1.png" }] },
              6: {
                data: [
                  {
                    goods_id: "mock_001",
                    goods_name: "MSW模拟商品 - 无线蓝牙耳机",
                    goods_image: "/img/product.jpg",
                    goods_price_min: 99,
                    goods_price_max: 199,
                    goods_sales: 1000,
                  },
                ],
              },
            },
          },
        },
      }),
    );
  }),

  rest.get(`${BASE}/captcha/image`, (req, res, ctx) => {
    return res(
      ctx.json({
        status: 200,
        message: "ok",
        data: {
          base64: "data:image/png;base64,mock_captcha",
          key: "mock_key_123",
        },
      }),
    );
  }),

  rest.post(`${BASE}/passport/login`, (req, res, ctx) => {
    return res(
      ctx.json({
        status: 200,
        message: "ok",
        data: {
          token: "mock_token_" + Date.now(),
          userId: "mock_user_001",
        },
      }),
    );
  }),

  rest.get(`${BASE}/category/list`, (req, res, ctx) => {
    return res(
      ctx.json({
        status: 200,
        message: "ok",
        data: {
          list: [
            {
              category_id: "1",
              name: "手机数码",
              children: [
                { category_id: "11", name: "手机", image: { external_url: "" } },
              ],
            },
          ],
        },
      }),
    );
  }),

  rest.get(`${BASE}/goods/list`, (req, res, ctx) => {
    return res(
      ctx.json({
        status: 200,
        message: "ok",
        data: {
          list: {
            data: [
              {
                goods_id: "mock_001",
                goods_name: "MSW模拟商品 - 无线蓝牙耳机",
                goods_image: "/img/product.jpg",
                goods_price_min: 99,
                goods_price_max: 199,
                goods_sales: 1000,
              },
            ],
            current_page: 1,
            last_page: 1,
            total: 1,
          },
        },
      }),
    );
  }),

  rest.get(`${BASE}/cart/list`, (req, res, ctx) => {
    return res(
      ctx.json({
        status: 200,
        message: "ok",
        data: {
          list: [
            {
              id: "cart_001",
              goods_id: "mock_001",
              goods_sku_id: "sku_001",
              goods_num: 1,
              goods: {
                goods_name: "MSW模拟商品",
                goods_image: "/img/product.jpg",
                goods_price_min: 99,
              },
            },
          ],
        },
      }),
    );
  }),
];
