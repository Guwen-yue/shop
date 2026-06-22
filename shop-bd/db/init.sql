-- shop-bd/db/init.sql
-- 完整建表脚本，可直接在 pgAdmin 中执行
-- 先在 pgAdmin 中创建数据库 shop，再执行此脚本

-- ========== 用户表 ==========
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  mobile VARCHAR(11) UNIQUE NOT NULL,
  nickname VARCHAR(50) DEFAULT '用户',
  avatar_url TEXT DEFAULT '',
  balance DECIMAL(10,2) DEFAULT 0.00,
  points INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========== 商品分类表 ==========
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  image_url TEXT DEFAULT '',
  parent_id INTEGER DEFAULT 0,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========== 商品表 ==========
CREATE TABLE IF NOT EXISTS goods (
  id SERIAL PRIMARY KEY,
  goods_name VARCHAR(255) NOT NULL,
  goods_image TEXT DEFAULT '',
  goods_price_min DECIMAL(10,2) NOT NULL DEFAULT 0,
  goods_price_max DECIMAL(10,2) NOT NULL DEFAULT 0,
  goods_sales INTEGER DEFAULT 0,
  stock_total INTEGER DEFAULT 0,
  content TEXT DEFAULT '',
  category_id INTEGER REFERENCES categories(id),
  status INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========== 商品 SKU 表 ==========
CREATE TABLE IF NOT EXISTS goods_skus (
  id SERIAL PRIMARY KEY,
  goods_id INTEGER REFERENCES goods(id) ON DELETE CASCADE,
  sku_name VARCHAR(255) DEFAULT '',
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  stock INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========== 商品图片表 ==========
CREATE TABLE IF NOT EXISTS goods_images (
  id SERIAL PRIMARY KEY,
  goods_id INTEGER REFERENCES goods(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0
);

-- ========== 商品评价表 ==========
CREATE TABLE IF NOT EXISTS comments (
  id SERIAL PRIMARY KEY,
  goods_id INTEGER REFERENCES goods(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id),
  content TEXT DEFAULT '',
  score INTEGER DEFAULT 5,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========== 购物车表 ==========
CREATE TABLE IF NOT EXISTS cart (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  goods_id INTEGER REFERENCES goods(id),
  goods_sku_id INTEGER REFERENCES goods_skus(id),
  goods_num INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========== 收货地址表 ==========
CREATE TABLE IF NOT EXISTS addresses (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(50) NOT NULL,
  phone VARCHAR(11) NOT NULL,
  province VARCHAR(50) DEFAULT '',
  city VARCHAR(50) DEFAULT '',
  region VARCHAR(50) DEFAULT '',
  detail VARCHAR(255) DEFAULT '',
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========== 订单表 ==========
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  order_no VARCHAR(64) UNIQUE NOT NULL,
  user_id INTEGER REFERENCES users(id),
  total_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_num INTEGER DEFAULT 0,
  order_status INTEGER DEFAULT 0,
  pay_type INTEGER DEFAULT 10,
  delivery INTEGER DEFAULT 10,
  remark TEXT DEFAULT '',
  address_id INTEGER REFERENCES addresses(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========== 订单商品表 ==========
CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
  goods_id INTEGER REFERENCES goods(id),
  goods_name VARCHAR(255) DEFAULT '',
  goods_image TEXT DEFAULT '',
  goods_price DECIMAL(10,2) DEFAULT 0,
  goods_num INTEGER DEFAULT 1,
  total_price DECIMAL(10,2) DEFAULT 0
);

-- ========== 搜索历史表 ==========
CREATE TABLE IF NOT EXISTS search_history (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  keyword VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 为搜索历史创建索引，加速查询
CREATE INDEX IF NOT EXISTS idx_search_history_user_id ON search_history(user_id);
CREATE INDEX IF NOT EXISTS idx_search_history_user_keyword ON search_history(user_id, keyword);

-- ========== 轮播图表 ==========
CREATE TABLE IF NOT EXISTS banners (
  id SERIAL PRIMARY KEY,
  image_url TEXT NOT NULL,
  link_url TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  status INTEGER DEFAULT 1
);

-- ========== 测试数据 ==========

INSERT INTO categories (name, image_url, parent_id, sort_order) VALUES
('手机数码', '', 0, 1),
('电脑办公', '', 0, 2),
('家用电器', '', 0, 3),
('服饰鞋包', '', 0, 4),
('食品生鲜', '', 0, 5);

INSERT INTO categories (name, image_url, parent_id, sort_order) VALUES
('手机', '', 1, 1),
('耳机', '', 1, 2),
('充电器', '', 1, 3),
('笔记本', '', 2, 1),
('台式机', '', 2, 2);

INSERT INTO goods (goods_name, goods_image, goods_price_min, goods_price_max, goods_sales, stock_total, category_id, content) VALUES
('Apple iPhone 15 Pro Max', '/img/product.jpg', 8999.00, 12999.00, 5680, 500, 6, '<p>全新A17 Pro芯片</p>'),
('Sony WH-1000XM5 降噪耳机', '/img/product.jpg', 1999.00, 2499.00, 3200, 300, 7, '<p>行业领先降噪</p>'),
('小米14 Ultra', '/img/product.jpg', 4999.00, 6999.00, 8900, 800, 6, '<p>徕卡影像旗舰</p>'),
('MacBook Pro 14 M3 Pro', '/img/product.jpg', 14999.00, 24999.00, 2100, 200, 9, '<p>Apple M3 Pro 芯片</p>'),
('华为 Mate 60 Pro', '/img/product.jpg', 5999.00, 7999.00, 12000, 600, 6, '<p>麒麟9000S</p>'),
('AirPods Pro 2', '/img/product.jpg', 1599.00, 1899.00, 15000, 1000, 7, '<p>自适应音频</p>');

INSERT INTO goods_skus (goods_id, sku_name, price, stock) VALUES
(1, '256GB 原色', 9999.00, 100),
(1, '512GB 原色', 11999.00, 80),
(2, '黑色', 1999.00, 200),
(2, '银色', 1999.00, 100),
(3, '12+256 黑色', 4999.00, 300),
(4, '18+512 深空黑', 14999.00, 50);

INSERT INTO goods_images (goods_id, image_url, sort_order) VALUES
(1, '/img/product.jpg', 1),
(1, '/img/banner1.jpg', 2),
(2, '/img/product.jpg', 1),
(3, '/img/product.jpg', 1);

INSERT INTO banners (image_url, link_url, sort_order) VALUES
('/img/banner1.jpg', '/prodetail/1', 1),
('/img/banner2.jpg', '/prodetail/2', 2),
('/img/banner3.jpg', '/prodetail/3', 3);

INSERT INTO users (mobile, nickname, balance) VALUES
('13800138000', '测试用户', 10000.00);

INSERT INTO addresses (user_id, name, phone, province, city, region, detail, is_default) VALUES
(1, '张三', '13800138000', '广东省', '深圳市', '南山区', '科技园南路1号', true);
