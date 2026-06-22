# hm-shopping 项目功能定位图

这个文档用于后续快速定位功能代码。项目是 Vue 2 + Vue Router + Vuex + Vant 的移动端商城，接口统一走 `src/utils/request.js`。

## 启动与全局入口

| 目标 | 文件 | 说明 |
| --- | --- | --- |
| 应用入口 | `src/main.js` | 创建 Vue 实例，挂载 `router`、`store`，导入 Vant 组件注册文件 |
| 根组件 | `src/App.vue` | 只负责渲染顶层 `<router-view />` |
| 路由配置 | `src/router/index.js` | 定义页面路由、底部 Layout 子路由、登录权限拦截 |
| Vuex 根仓库 | `src/store/index.js` | 注册 `cart`、`user` 模块，提供全局 `token` getter |
| Vant 注册 | `src/utils/vant-ui.js` | 集中按需注册 Vant 组件 |
| 请求封装 | `src/utils/request.js` | Axios 实例、baseURL、loading、token 请求头、响应错误处理 |
| 本地存储 | `src/utils/storage.js` | 登录信息和搜索历史的 localStorage 读写 |
| 公共样式 | `src/styles/common.less` | 通用 Less 样式 |

## 路由与页面

| 路由 | 页面文件 | 功能 |
| --- | --- | --- |
| `/` | `src/views/layout/index.vue` | 主布局，包含二级路由出口和底部 Tabbar |
| `/home` | `src/views/layout/home.vue` | 首页，轮播、导航、推荐内容 |
| `/category` | `src/views/layout/category.vue` | 商品分类页 |
| `/cart` | `src/views/layout/cart.vue` | 购物车页，列表、勾选、数量、删除、结算 |
| `/user` | `src/views/layout/user.vue` | 我的页面，登录态、用户信息、订单入口 |
| `/search` | `src/views/search/index.vue` | 搜索首页，搜索历史 |
| `/searchlist` | `src/views/search/list.vue` | 商品搜索/分类结果列表 |
| `/prodetail/:id` | `src/views/prodetail/index.vue` | 商品详情、评价、加入购物车、立即购买 |
| `/login` | `src/views/login/index.vue` | 手机验证码登录 |
| `/pay` | `src/views/pay/index.vue` | 订单结算台，地址、订单确认、提交订单 |
| `/myorder` | `src/views/myorder/index.vue` | 我的订单列表 |

需要登录的路由在 `src/router/index.js` 的 `authUrls` 中维护，目前包括 `/pay`、`/myorder`。

## 功能到文件速查

### 首页

| 职责 | 文件 |
| --- | --- |
| 首页 UI 与跳转 | `src/views/layout/home.vue` |
| 首页数据接口 | `src/api/home.js` 的 `getHomeData()` |
| 相关静态图 | `src/assets/banner*.jpg`、`src/assets/nav1.png`、`src/assets/main.png` |

### 分类

| 职责 | 文件 |
| --- | --- |
| 分类 UI、左侧分类切换、右侧商品分类跳转 | `src/views/layout/category.vue` |
| 分类数据接口 | `src/api/category.js` 的 `getCategoryData()` |
| 分类入口跳转到商品列表 | `/searchlist?categoryId=...` |

### 搜索与商品列表

| 职责 | 文件 |
| --- | --- |
| 搜索框、历史记录维护 | `src/views/search/index.vue` |
| 搜索历史 localStorage | `src/utils/storage.js` 的 `getHistoryList()`、`setHistoryList()` |
| 搜索结果/分类商品列表 | `src/views/search/list.vue` |
| 商品列表接口 | `src/api/product.js` 的 `getProList()` |
| 商品列表项组件 | `src/components/GoodsItem1.vue` |
| 商品详情跳转 | `GoodsItem1.vue` 跳转 `/prodetail/:id` |

### 商品详情

| 职责 | 文件 |
| --- | --- |
| 详情页 UI、轮播、评价、商品描述 | `src/views/prodetail/index.vue` |
| 商品详情接口 | `src/api/product.js` 的 `getProDetail(goodsId)` |
| 商品评价接口 | `src/api/product.js` 的 `getProComments(goodsId, limit)` |
| 数量选择组件 | `src/components/CountBox.vue` |
| 加入购物车接口 | `src/api/cart.js` 的 `addCart()` |
| 登录确认弹窗 | `src/mixins/loginConfirm.js` |
| 立即购买跳转 | `/pay?mode=buyNow&goodsId=...&goodsSkuId=...&goodsNum=...` |

### 购物车

| 职责 | 文件 |
| --- | --- |
| 购物车页面 UI、编辑、全选、结算入口 | `src/views/layout/cart.vue` |
| 购物车状态管理 | `src/store/modules/cart.js` |
| 购物车接口 | `src/api/cart.js` |
| 数量输入组件 | `src/components/CountBox.vue` |
| 购物车结算跳转 | `/pay?mode=cart&cartIds=...` |

`src/store/modules/cart.js` 中主要内容：

| 类型 | 名称 | 说明 |
| --- | --- | --- |
| state | `cartList` | 当前购物车列表 |
| mutation | `setCartList` | 设置购物车列表 |
| mutation | `toggleCheck` | 切换单个商品选中状态 |
| mutation | `toggleAllCheck` | 全选/取消全选 |
| mutation | `changeCount` | 本地修改商品数量 |
| action | `getCartAction` | 拉取购物车列表并补充 `isChecked` |
| action | `changeCountAction` | 本地改数量后同步后端 |
| action | `delSelect` | 删除已选商品后重新拉取 |
| getter | `cartTotal` | 购物车商品总件数 |
| getter | `selCartList` | 已选商品列表 |
| getter | `selCount` | 已选商品数量 |
| getter | `selPrice` | 已选商品总价 |
| getter | `isAllChecked` | 是否全选 |

### 登录与用户

| 职责 | 文件 |
| --- | --- |
| 登录页 UI、图形验证码、短信验证码、登录提交 | `src/views/login/index.vue` |
| 登录接口 | `src/api/login.js` |
| 登录信息状态 | `src/store/modules/user.js` |
| 登录信息持久化 | `src/utils/storage.js` |
| 我的页面 | `src/views/layout/user.vue` |
| 用户信息接口 | `src/api/user.js` 的 `getUserInfoDetail()` |
| 登录确认 mixin | `src/mixins/loginConfirm.js` |

登录成功后，用户信息写入 Vuex `user/userInfo`，同时持久化到 localStorage 的 `hm_shopping_info`。

### 订单结算与支付

| 职责 | 文件 |
| --- | --- |
| 结算页 UI、订单确认、提交订单 | `src/views/pay/index.vue` |
| 地址列表接口 | `src/api/address.js` 的 `getAddressList()` |
| 订单确认接口 | `src/api/order.js` 的 `checkOrder(mode, obj)` |
| 提交订单接口 | `src/api/order.js` 的 `submitOrder(mode, obj)` |
| 登录确认 | `src/mixins/loginConfirm.js` |

结算页支持两种模式：

| mode | 来源 | 参数 |
| --- | --- | --- |
| `cart` | 购物车结算 | `cartIds` |
| `buyNow` | 商品详情立即购买 | `goodsId`、`goodsSkuId`、`goodsNum` |

### 我的订单

| 职责 | 文件 |
| --- | --- |
| 订单列表页 | `src/views/myorder/index.vue` |
| 订单列表组件 | `src/components/OrderListItem.vue` |
| 订单列表接口 | `src/api/order.js` 的 `getMyOrderList(dataType, page)` |
| 我的页面订单入口 | `src/views/layout/user.vue` |

`/myorder` 通过 query 参数 `dataType` 区分订单筛选，例如 `all`、`payment`、`delivery`、`received`。

## API 文件索引

| 文件 | 导出函数 | 业务域 |
| --- | --- | --- |
| `src/api/home.js` | `getHomeData` | 首页 |
| `src/api/category.js` | `getCategoryData` | 分类 |
| `src/api/product.js` | `getProList`、`getProDetail`、`getProComments` | 商品 |
| `src/api/cart.js` | `addCart`、`getCartList`、`changeCount`、`delSelect` | 购物车 |
| `src/api/login.js` | `getPicCode`、`getMsgCode`、`codeLogin` | 登录 |
| `src/api/user.js` | `getUserInfoDetail` | 用户 |
| `src/api/address.js` | `getAddressList` | 地址 |
| `src/api/order.js` | `checkOrder`、`submitOrder`、`getMyOrderList` | 订单 |

## 公共组件索引

| 组件 | 文件 | 用途 |
| --- | --- | --- |
| 商品列表项 | `src/components/GoodsItem1.vue` | 展示商品图、名称、销量、价格，点击进入详情 |
| 数量选择器 | `src/components/CountBox.vue` | 通过 `value` + `input` 实现 v-model，用于购物车和详情购买数量 |
| 订单列表项 | `src/components/OrderListItem.vue` | 展示订单时间、状态、商品、金额和操作按钮 |

## 常见修改入口

| 要改什么 | 优先看这些文件 |
| --- | --- |
| 改接口域名、token 请求头、loading、错误提示 | `src/utils/request.js` |
| 改路由或新增页面 | `src/router/index.js`、`src/views/...` |
| 改底部导航 | `src/views/layout/index.vue` |
| 改登录态或 token 存储 | `src/store/modules/user.js`、`src/utils/storage.js`、`src/store/index.js` |
| 改购物车计算逻辑 | `src/store/modules/cart.js` |
| 改购物车页面交互 | `src/views/layout/cart.vue` |
| 改商品详情购买链路 | `src/views/prodetail/index.vue`、`src/views/pay/index.vue` |
| 改订单列表展示 | `src/views/myorder/index.vue`、`src/components/OrderListItem.vue` |
| 改搜索历史 | `src/views/search/index.vue`、`src/utils/storage.js` |

## 代码查找建议

后续定位问题时，可以优先按下面路径查：

1. 页面问题：先从 `src/router/index.js` 找路由对应的 `src/views/...` 页面。
2. 接口问题：页面中找 `@/api/...` 引用，再进入对应 `src/api/*.js`。
3. 跨页面状态问题：先看 `src/store/index.js`，再看 `src/store/modules/*.js`。
4. 登录权限问题：看 `src/router/index.js` 的 `authUrls` 和 `src/mixins/loginConfirm.js`。
5. 本地缓存问题：看 `src/utils/storage.js`。
