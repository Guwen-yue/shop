# shop 项目功能定位图

项目分为前端（`shop-fd`）和后端（`shop-bd`）两部分，已完成前后端联调。

- **前端**：Vue 2.7 + Vue Router + Vuex + Pinia + Vant + TailwindCSS + localforage，接口走 `shop-fd/src/utils/request.js` → `http://localhost:3000/api`
- **后端**：Node.js + Express + PostgreSQL，入口 `shop-bd/index.js`，端口 3000
- **数据库**：PostgreSQL，库名 `shop`，密码 `3240142188`

## 项目目录结构

```
day8/
├── shop-fd/                    # 前端项目
│   ├── index.html              # Vite 入口 HTML
│   ├── vite.config.js          # Vite 配置（开发环境）
│   ├── vue.config.js           # Webpack 配置（生产环境 + PWA）
│   ├── tailwind.config.js      # TailwindCSS 配置
│   ├── tsconfig.json           # TypeScript 配置（增量类型声明）
│   ├── vitest.config.js        # Vitest 测试配置
│   ├── commitlint.config.js    # commitlint 配置
│   ├── .eslintrc.js            # ESLint 配置
│   ├── .prettierrc             # Prettier 配置
│   ├── .lintstagedrc.json      # lint-staged 配置
│   ├── .husky/                 # Git hooks
│   ├── public/
│   │   ├── img/                # 商品/轮播图片（数据库路径对应）
│   │   └── manifest.json       # PWA 配置
│   └── src/
│       ├── api/                # 接口请求模块
│       ├── assets/             # 静态资源（banner*.jpg、product.jpg 等）
│       ├── components/         # 公共组件
│       ├── mixins/             # 混入（loginConfirm）
│       ├── mocks/              # MSW Mock（开发环境 ?mock=true 启用）
│       ├── router/             # 路由配置
│       ├── store/              # Vuex 状态管理（原版保留）
│       ├── stores/             # Pinia 状态管理（新增，与 Vuex 并存）
│       ├── styles/             # 样式（common.less + tailwind.css）
│       ├── types/              # TypeScript 类型声明
│       ├── utils/              # 工具函数
│       └── views/              # 页面组件
├── shop-bd/                    # 后端项目
│   ├── index.js                # Express 入口
│   ├── .env                    # 环境变量
│   ├── db/
│   │   ├── index.js            # pg 连接池
│   │   └── init.sql            # 建表 + 测试数据 SQL
│   ├── middleware/              # 中间件（cors、auth、validate、errorHandler）
│   ├── routes/                 # 路由（9 个模块）
│   ├── controllers/            # 控制器（9 个模块）
│   └── utils/                  # 工具（response、token）
├── project_map.md              # 本文件，项目总览
└── shop-bd-api.md              # 后端接口文档
```

---

## 前端（shop-fd）当前状态

### 已完成的升级改造

| 改造项 | 状态 | 说明 |
| --- | --- | --- |
| localforage 替换 localStorage | ✅ | `src/utils/storage.js`，IndexedDB 存储，自动降级 |
| request.js SWR 缓存 | ✅ | GET 请求 30s 缓存 + 请求去重 + 弱网重试 |
| Pinia 状态管理 | ✅ | `src/stores/` 目录，与 Vuex 并存 |
| TailwindCSS | ✅ | `tailwind.config.js` + `postcss.config.js` |
| TypeScript 类型声明 | ✅ | `tsconfig.json` + `src/types/` |
| Vite 双构建 | ✅ | `vite.config.js`（开发）+ `vue.config.js`（生产） |
| ESLint + Prettier | ✅ | `.eslintrc.js` + `.prettierrc` |
| Husky + commitlint | ✅ | `.husky/` + `commitlint.config.js`（需 git init 后生效） |
| Vitest 单元测试 | ✅ | `vitest.config.js` + `tests/` |
| MSW Mock | ✅ | `src/mocks/`（开发环境 ?mock=true 启用） |
| web-vitals | ✅ | `src/utils/vitals.js`（生产环境启用） |
| PWA | ✅ | `vue.config.js` workbox + `public/manifest.json` |
| 接口切换到本地后端 | ✅ | `request.js` baseURL → `http://localhost:3000/api` |

### 启动命令

```bash
cd shop-fd
npm install
npm run serve        # Webpack 开发服务（端口 8080）
npm run dev          # Vite 开发服务（端口 8080）
npm run test         # Vitest 测试
```

### 启动与全局入口

| 目标 | 文件 | 说明 |
| --- | | --- |
| 应用入口 | `src/main.js` | Vue 实例 + Vuex + Pinia + Vant + TailwindCSS + localforage 同步 |
| 根组件 | `src/App.vue` | 渲染顶层 `<router-view />` |
| 路由配置 | `src/router/index.js` | 页面路由、底部 Layout 子路由、登录权限拦截 |
| Vuex 根仓库 | `src/store/index.js` | `cart`、`user` 模块，全局 `token` getter |
| Pinia stores | `src/stores/` | `useUserStore`、`useCartStore`（与 Vuex 并存） |
| 请求封装 | `src/utils/request.js` | Axios + SWR 缓存 + 去重 + 重试，baseURL 指向本地后端 |
| 本地存储 | `src/utils/storage.js` | localforage（IndexedDB）+ 同步兼容层 |

### 路由与页面

| 路由 | 页面文件 | 功能 | 后端接口状态 |
| --- | | --- | --- |
| `/` | `src/views/layout/index.vue` | 主布局，底部 Tabbar | — |
| `/home` | `src/views/layout/home.vue` | 首页，轮播、导航、推荐 | ✅ 已联调 |
| `/category` | `src/views/layout/category.vue` | 商品分类页 | ✅ 已联调 |
| `/cart` | `src/views/layout/cart.vue` | 购物车页 | ✅ 已联调 |
| `/user` | `src/views/layout/user.vue` | 我的页面 | ✅ 已联调 |
| `/search` | `src/views/search/index.vue` | 搜索首页（含搜索历史） | ✅ 已联调 |
| `/searchlist` | `src/views/search/list.vue` | 商品搜索结果列表 | ✅ 已联调 |
| `/prodetail/:id` | `src/views/prodetail/index.vue` | 商品详情 | ✅ 已联调 |
| `/login` | `src/views/login/index.vue` | 手机验证码登录 | ✅ 已联调并验证 |
| `/pay` | `src/views/pay/index.vue` | 订单结算台 | ✅ 已联调 |
| `/myorder` | `src/views/myorder/index.vue` | 我的订单列表 | ✅ 已联调 |

### 前端 API 文件索引

| 文件 | 导出函数 | 业务域 | 状态 |
| --- | | --- | --- |
| `src/api/home.js` | `getHomeData` | 首页数据 | ✅ 已联调 |
| `src/api/category.js` | `getCategoryData` | 商品分类 | ✅ 已联调 |
| `src/api/product.js` | `getProList`、`getProDetail`、`getProComments` | 商品 | ✅ 已联调 |
| `src/api/cart.js` | `addCart`、`getCartList`、`changeCount`、`delSelect` | 购物车 | ✅ 已联调 |
| `src/api/login.js` | `getPicCode`、`getMsgCode`、`codeLogin` | 登录验证 | ✅ 已联调并验证 |
| `src/api/user.js` | `getUserInfoDetail` | 用户信息 | ✅ 已联调 |
| `src/api/address.js` | `getAddressList` | 收货地址 | ✅ 已联调 |
| `src/api/order.js` | `checkOrder`、`submitOrder`、`getMyOrderList` | 订单 | ✅ 已联调 |
| `src/api/search.js` | `getSearchHistory`、`addSearchHistory`、`clearSearchHistory` | 搜索历史 | ✅ 已联调 |

### 公共组件

| 组件 | 文件 | 用途 |
| --- | | --- |
| 商品列表项 | `src/components/GoodsItem1.vue` | 展示商品图、名称、销量、价格 |
| 数量选择器 | `src/components/CountBox.vue` | `value` + `input` 实现 v-model |
| 订单列表项 | `src/components/OrderListItem.vue` | 订单时间、状态、商品、金额 |

### 状态管理双轨制

Vuex（原版保留，页面继续用）和 Pinia（新增，可逐步迁移）并存：

| 模块 | Vuex 文件 | Pinia 文件 | 说明 |
| --- | | --- | --- |
| 用户 | `src/store/modules/user.js` | `src/stores/user.js` | 登录信息、token |
| 购物车 | `src/store/modules/cart.js` | `src/stores/cart.js` | 购物车列表、勾选、数量 |

### 常见修改入口

| 要改什么 | 优先看这些文件 |
| --- | --- |
| 改接口域名 | `src/utils/request.js` 的 `baseURL` |
| 改路由或新增页面 | `src/router/index.js`、`src/views/...` |
| 改底部导航 | `src/views/layout/index.vue` |
| 改登录态 | `src/store/modules/user.js`、`src/utils/storage.js` |
| 改购物车逻辑 | `src/store/modules/cart.js` |
| 改商品详情购买链路 | `src/views/prodetail/index.vue`、`src/views/pay/index.vue` |
| 改订单列表 | `src/views/myorder/index.vue`、`src/components/OrderListItem.vue` |
| 改搜索历史 | `src/views/search/index.vue`、`src/api/search.js`、`src/utils/storage.js` |

---

## 后端（shop-bd）当前状态

### 技术栈

- **框架**：Express 4.x
- **数据库**：PostgreSQL 18，库名 `shop`
- **认证**：JWT（7 天有效期）
- **端口**：3000

### 启动命令

```bash
cd shop-bd
npm install
npm run dev          # nodemon 开发模式
npm run start        # node 生产模式
npm run db:init      # 重新初始化数据库
```

### 目录结构

| 目标 | 文件 | 说明 |
| --- | | --- |
| 入口 | `index.js` | Express 应用、中间件注册、路由挂载 |
| 数据库连接 | `db/index.js` | pg 连接池，`query()` 方法 |
| 建表脚本 | `db/init.sql` | 12 张表 + 测试数据 |
| JWT 工具 | `utils/token.js` | `generateToken()`、`verifyToken()` |
| 响应格式 | `utils/response.js` | `success(res, data)`、`fail(res, msg)` |
| 跨域 | `middleware/cors.js` | CORS 配置 |
| 鉴权 | `middleware/auth.js` | JWT 验证，`req.user` 注入 |
| 参数校验 | `middleware/validate.js` | express-validator 校验结果处理 |
| 错误处理 | `middleware/errorHandler.js` | 全局错误捕获 |

### 后端接口状态

| 路由文件 | 接口 | 方法 | 对应前端 | 状态 |
| --- | | --- | --- | --- |
| `routes/auth.js` | `/api/captcha/image` | GET | `getPicCode()` | ✅ 已验证 |
| `routes/auth.js` | `/api/captcha/sendSmsCaptcha` | POST | `getMsgCode()` | ✅ 已验证 |
| `routes/auth.js` | `/api/passport/login` | POST | `codeLogin()` | ✅ 已验证 |
| `routes/user.js` | `/api/user/info` | GET | `getUserInfoDetail()` | ✅ 已验证 |
| `routes/home.js` | `/api/page/detail` | GET | `getHomeData()` | ✅ 已联调 |
| `routes/category.js` | `/api/category/list` | GET | `getCategoryData()` | ✅ 已联调 |
| `routes/product.js` | `/api/goods/list` | GET | `getProList()` | ✅ 已联调 |
| `routes/product.js` | `/api/goods/detail` | GET | `getProDetail()` | ✅ 已联调 |
| `routes/product.js` | `/api/comment/listRows` | GET | `getProComments()` | ✅ 已联调 |
| `routes/cart.js` | `/api/cart/add` | POST | `addCart()` | ✅ 已联调 |
| `routes/cart.js` | `/api/cart/list` | GET | `getCartList()` | ✅ 已联调 |
| `routes/cart.js` | `/api/cart/update` | POST | `changeCount()` | ✅ 已联调 |
| `routes/cart.js` | `/api/cart/clear` | POST | `delSelect()` | ✅ 已联调 |
| `routes/address.js` | `/api/address/list` | GET | `getAddressList()` | ✅ 已联调 |
| `routes/order.js` | `/api/checkout/order` | GET | `checkOrder()` | ✅ 已联调 |
| `routes/order.js` | `/api/checkout/submit` | POST | `submitOrder()` | ✅ 已联调 |
| `routes/order.js` | `/api/order/list` | GET | `getMyOrderList()` | ✅ 已联调 |
| `routes/search.js` | `/api/search/history` | GET | `getSearchHistory()` | ✅ 已联调 |
| `routes/search.js` | `/api/search/history` | POST | `addSearchHistory()` | ✅ 已联调 |
| `routes/search.js` | `/api/search/history` | DELETE | `clearSearchHistory()` | ✅ 已联调 |

### 数据库表

| 表名 | 说明 | 测试数据 |
| --- | | --- |
| `users` | 用户表 | 1 个测试用户（13800138000） |
| `categories` | 商品分类表 | 5 个一级 + 5 个二级分类 |
| `goods` | 商品表 | 6 个商品 |
| `goods_skus` | 商品 SKU 表 | 6 个 SKU |
| `goods_images` | 商品图片表 | 4 条记录 |
| `comments` | 商品评价表 | 空 |
| `cart` | 购物车表 | 空 |
| `addresses` | 收货地址表 | 1 条测试地址 |
| `orders` | 订单表 | 空 |
| `order_items` | 订单商品表 | 空 |
| `banners` | 轮播图表 | 3 条记录 |
| `search_history` | 搜索历史表 | 空 |

### 开发模式特殊功能

- **万能验证码**：登录时短信验证码输入 `000000` 可直接登录，无需真实验证码
- **控制台打印**：短信验证码和登录信息会在后端控制台打印

---

## 代码查找建议

1. **页面问题**：从 `src/router/index.js` 找路由 → `src/views/...` 页面
2. **接口问题**：页面中 `@/api/...` → `src/api/*.js` → 后端 `routes/*.js` → `controllers/*.js`
3. **状态管理**：Vuex 看 `src/store/modules/*.js`，Pinia 看 `src/stores/*.js`
4. **登录权限**：`src/router/index.js` 的 `authUrls` + `src/mixins/loginConfirm.js`
5. **本地缓存**：`src/utils/storage.js`（localforage + 同步兼容层）
6. **后端接口**：`shop-bd-api.md` → `shop-bd/routes/*.js` → `shop-bd/controllers/*.js`
7. **数据库**：`shop-bd/db/init.sql`（表结构）→ `shop-bd/db/index.js`（连接）
