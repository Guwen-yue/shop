# shop-bd 后端接口文档

后端已完成搭建并联调通过。所有接口与前端 `shop-fd/src/api/` 完全对齐。

## 基础信息

| 项目 | 值 |
| --- | --- |
| 框架 | Express 4.x |
| 数据库 | PostgreSQL 18，库名 `shop` |
| 端口 | 3000 |
| 认证 | JWT（7 天有效期），请求头 `Access-Token` |
| 响应格式 | `{ status: 200, message: "ok", data: {...} }` |

## 启动步骤

```bash
# 1. 创建数据库（pgAdmin 或命令行）
#    CREATE DATABASE shop;

# 2. 初始化表和测试数据
cd shop-bd
psql -U postgres -d shop -f db/init.sql
# 或：npm run db:init

# 3. 安装依赖
npm install

# 4. 启动
npm run dev          # nodemon 开发模式
npm run start        # node 生产模式
```

## 环境变量（.env）

```
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=3240142188
DB_NAME=shop
JWT_SECRET=hm_shopping_jwt_secret_2024
```

---

## 接口清单（共 9 个模块）

### 1. 用户认证（routes/auth.js → controllers/authController.js）

| 接口 | 方法 | 路径 | 认证 | 状态 |
| --- | --- | --- | --- | --- |
| 获取图形验证码 | GET | `/api/captcha/image` | 否 | ✅ |
| 发送短信验证码 | POST | `/api/captcha/sendSmsCaptcha` | 否 | ✅ |
| 验证码登录 | POST | `/api/passport/login` | 否 | ✅ |

**GET /api/captcha/image**
```json
// 响应
{
  "status": 200,
  "data": {
    "base64": "data:image/svg+xml;base64,...",
    "key": "uuid-string"
  }
}
```

**POST /api/captcha/sendSmsCaptcha**
```json
// 请求
{ "form": { "captchaCode": "ABCD", "captchaKey": "uuid", "mobile": "13800138000" } }
// 响应
{ "status": 200, "message": "短信发送成功", "data": null }
// 开发模式：验证码在后端控制台打印
```

**POST /api/passport/login**
```json
// 请求
{ "form": { "mobile": "13800138000", "smsCode": "123456", "isParty": false, "partyData": {} } }
// 响应
{ "status": 200, "data": { "token": "jwt-string", "userId": "1" } }
// 开发模式：smsCode 填 "000000" 可直接登录（万能验证码）
```

### 2. 用户信息（routes/user.js → controllers/userController.js）

| 接口 | 方法 | 路径 | 认证 | 状态 |
| --- | --- | --- | --- | --- |
| 获取用户详情 | GET | `/api/user/info` | 是 | ✅ |

**GET /api/user/info**
```json
// 响应
{
  "status": 200,
  "data": {
    "userInfo": {
      "id": 1,
      "mobile": "13800138000",
      "nickname": "测试用户",
      "avatar_url": "",
      "pay_money": "10000.00",
      "points": 0
    }
  }
}
```

### 3. 首页（routes/home.js → controllers/homeController.js）

| 接口 | 方法 | 路径 | 认证 | 状态 |
| --- | --- | --- | --- | --- |
| 首页数据 | GET | `/api/page/detail` | 否 | ✅ |

**GET /api/page/detail**
```json
// 响应
{
  "status": 200,
  "data": {
    "pageData": {
      "items": {
        "1": { "data": [{ "id": 1, "imgUrl": "/img/banner1.jpg" }] },
        "3": { "data": [{ "imgUrl": "" }] },
        "6": { "data": [{ "goods_id": "1", "goods_name": "...", "goods_image": "...", "goods_price_min": 8999 }] }
      }
    }
  }
}
```

### 4. 分类（routes/category.js → controllers/categoryController.js）

| 接口 | 方法 | 路径 | 认证 | 状态 |
| --- | --- | --- | --- | --- |
| 分类列表 | GET | `/api/category/list` | 否 | ✅ |

**GET /api/category/list**
```json
// 响应
{
  "status": 200,
  "data": {
    "list": [
      {
        "category_id": "1",
        "name": "手机数码",
        "image": { "external_url": "" },
        "children": [
          { "category_id": "6", "name": "手机", "image": { "external_url": "" } }
        ]
      }
    ]
  }
}
```

### 5. 商品（routes/product.js → controllers/productController.js）

| 接口 | 方法 | 路径 | 认证 | 状态 |
| --- | --- | --- | --- | --- |
| 商品列表 | GET | `/api/goods/list` | 否 | ✅ |
| 商品详情 | GET | `/api/goods/detail` | 否 | ✅ |
| 商品评价 | GET | `/api/comment/listRows` | 否 | ✅ |

**GET /api/goods/list?categoryId=&goodsName=&page=**
```json
// 响应
{
  "status": 200,
  "data": {
    "list": {
      "data": [{ "goods_id": "1", "goods_name": "...", "goods_image": "...", "goods_price_min": 8999, "goods_price_max": 12999, "goods_sales": 5680 }],
      "current_page": 1,
      "last_page": 1,
      "total": 6
    }
  }
}
```

**GET /api/goods/detail?goodsId=1**
```json
// 响应
{
  "status": 200,
  "data": {
    "detail": {
      "goods_id": "1",
      "goods_name": "Apple iPhone 15 Pro Max",
      "goods_image": "/img/product.jpg",
      "goods_price_min": 8999,
      "goods_price_max": 12999,
      "goods_sales": 5680,
      "stock_total": 500,
      "content": "<p>全新A17 Pro芯片</p>",
      "goods_images": [{ "external_url": "/img/product.jpg" }],
      "skuList": [{ "goods_sku_id": "1", "sku_name": "256GB 原色", "price": 9999, "stock": 100 }]
    }
  }
}
```

**GET /api/comment/listRows?goodsId=1&limit=3**
```json
// 响应
{ "status": 200, "data": { "list": [], "total": 0 } }
```

### 6. 购物车（routes/cart.js → controllers/cartController.js）

| 接口 | 方法 | 路径 | 认证 | 状态 |
| --- | --- | --- | --- | --- |
| 添加购物车 | POST | `/api/cart/add` | 是 | ✅ |
| 购物车列表 | GET | `/api/cart/list` | 是 | ✅ |
| 修改数量 | POST | `/api/cart/update` | 是 | ✅ |
| 删除商品 | POST | `/api/cart/clear` | 是 | ✅ |

**POST /api/cart/add**
```json
// 请求
{ "goodsId": 1, "goodsNum": 1, "goodsSkuId": 1 }
// 响应
{ "status": 200, "data": { "cartTotal": 3 } }
```

**GET /api/cart/list**
```json
// 响应
{
  "status": 200,
  "data": {
    "list": [{
      "id": "1",
      "goods_id": "1",
      "goods_sku_id": "1",
      "goods_num": 2,
      "goods": { "goods_name": "...", "goods_image": "...", "goods_price_min": 8999 }
    }]
  }
}
```

**POST /api/cart/update**
```json
// 请求
{ "goodsId": 1, "goodsNum": 3, "goodsSkuId": 1 }
```

**POST /api/cart/clear**
```json
// 请求
{ "cartIds": ["1", "2"] }
```

### 7. 收货地址（routes/address.js → controllers/addressController.js）

| 接口 | 方法 | 路径 | 认证 | 状态 |
| --- | --- | --- | --- | --- |
| 地址列表 | GET | `/api/address/list` | 是 | ✅ |

**GET /api/address/list**
```json
// 响应
{
  "status": 200,
  "data": {
    "list": [{
      "address_id": "1",
      "name": "张三",
      "phone": "13800138000",
      "detail": "科技园南路1号",
      "region": { "province": "广东省", "city": "深圳市", "region": "南山区" }
    }]
  }
}
```

### 8. 订单（routes/order.js → controllers/orderController.js）

| 接口 | 方法 | 路径 | 认证 | 状态 |
| --- | --- | --- | --- | --- |
| 订单确认 | GET | `/api/checkout/order` | 是 | ✅ |
| 提交订单 | POST | `/api/checkout/submit` | 是 | ✅ |
| 订单列表 | GET | `/api/order/list` | 是 | ✅ |

**GET /api/checkout/order?mode=cart&cartIds=1,2**
```json
// 响应
{
  "status": 200,
  "data": {
    "order": {
      "goodsList": [{ "goods_id": "1", "goods_name": "...", "goods_image": "...", "total_num": 2, "total_pay_price": "17998.00" }],
      "orderTotalNum": 2,
      "orderTotalPrice": "17998.00"
    },
    "personal": { "balance": "10000.00" }
  }
}
```

**GET /api/checkout/order?mode=buyNow&goodsId=1&goodsSkuId=1&goodsNum=1**

**POST /api/checkout/submit**
```json
// 请求（购物车模式）
{ "mode": "cart", "cartIds": "1,2", "remark": "请尽快发货" }
// 请求（立即购买模式）
{ "mode": "buyNow", "goodsId": 1, "goodsSkuId": 1, "goodsNum": 1, "remark": "" }
// 响应
{ "status": 200, "data": { "orderId": 1, "orderNo": "ORD1719..." } }
```

**GET /api/order/list?dataType=all&page=1**
- `dataType`: `all` 全部 | `payment` 待支付 | `delivery` 待发货 | `received` 待收货

### 9. 搜索历史（routes/search.js → controllers/searchController.js）

| 接口 | 方法 | 路径 | 认证 | 状态 |
| --- | --- | --- | --- | --- |
| 获取搜索历史 | GET | `/api/search/history` | 是 | ✅ |
| 添加搜索历史 | POST | `/api/search/history` | 是 | ✅ |
| 清空搜索历史 | DELETE | `/api/search/history` | 是 | ✅ |

**GET /api/search/history**
```json
// 响应（最近 10 条，按时间倒序）
{
  "status": 200,
  "data": [
    { "keyword": "手机", "created_at": "2024-01-15T10:30:00.000Z" },
    { "keyword": "耳机", "created_at": "2024-01-15T09:20:00.000Z" }
  ]
}
```

**POST /api/search/history**
```json
// 请求
{ "keyword": "手机" }
// 响应
{ "status": 200, "message": "添加成功", "data": null }
// 说明：相同关键词会去重，自动置顶，最多保留 10 条
```

**DELETE /api/search/history**
```json
// 响应
{ "status": 200, "message": "清空成功", "data": null }
```

---

## 数据库表结构（共 12 张表）

| 表名 | 主要字段 | 说明 |
| --- | | --- |
| `users` | id, mobile, nickname, avatar_url, balance, points | 用户 |
| `categories` | id, name, image_url, parent_id, sort_order | 分类（parent_id=0 为一级） |
| `goods` | id, goods_name, goods_image, goods_price_min/max, goods_sales, stock_total, category_id | 商品 |
| `goods_skus` | id, goods_id, sku_name, price, stock | SKU |
| `goods_images` | id, goods_id, image_url, sort_order | 商品图片 |
| `comments` | id, goods_id, user_id, content, score | 评价 |
| `cart` | id, user_id, goods_id, goods_sku_id, goods_num | 购物车 |
| `addresses` | id, user_id, name, phone, province, city, region, detail, is_default | 地址 |
| `orders` | id, order_no, user_id, total_price, total_num, order_status, remark, address_id | 订单 |
| `order_items` | id, order_id, goods_id, goods_name, goods_image, goods_price, goods_num, total_price | 订单商品 |
| `banners` | id, image_url, link_url, sort_order, status | 轮播图 |
| `search_history` | id, user_id, keyword, created_at | 搜索历史 |

## 测试数据

| 数据 | 详情 |
| --- | --- |
| 测试用户 | 手机号 `13800138000`，余额 10000 元 |
| 测试地址 | 张三，广东省深圳市南山区科技园南路1号 |
| 商品 | 6 个（iPhone 15 Pro Max、Sony 耳机、小米14 Ultra 等） |
| 分类 | 5 个一级 + 5 个二级 |
| 轮播图 | 3 张（`/img/banner1-3.jpg`） |

## 前端切换指南

前端 `src/utils/request.js` 的 `baseURL` 已改为 `http://localhost:3000/api`，无需其他修改。响应格式 `{ status, message, data }` 与前端拦截器完全匹配。
