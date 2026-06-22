const svgCaptcha = require("svg-captcha");
const { v4: uuidv4 } = require("uuid");
const { query } = require("../db");
const { success, fail } = require("../utils/response");
const { generateToken } = require("../utils/token");

// 存储图形验证码（生产环境建议用 Redis）
const captchaStore = new Map();
// 存储短信验证码
const smsStore = new Map();

/**
 * 获取图形验证码
 * GET /api/captcha/image
 */
exports.getCaptcha = (req, res) => {
  const captcha = svgCaptcha.create({
    size: 4,
    ignoreChars: "0o1ilI",
    noise: 2,
    color: true,
    background: "#f5f5f5",
  });

  const key = uuidv4();
  captchaStore.set(key, {
    text: captcha.text.toLowerCase(),
    expire: Date.now() + 5 * 60 * 1000,
  });

  // 清理过期验证码
  for (const [k, v] of captchaStore) {
    if (v.expire < Date.now()) captchaStore.delete(k);
  }

  success(res, {
    base64: `data:image/svg+xml;base64,${Buffer.from(captcha.data).toString("base64")}`,
    key,
  });
};

/**
 * 发送短信验证码
 * POST /api/captcha/sendSmsCaptcha
 */
exports.sendSmsCode = (req, res) => {
  const { captchaCode, captchaKey, mobile } = req.body.form || req.body || {};

  if (!captchaCode || !captchaKey || !mobile) {
    return fail(res, "验证码信息不完整");
  }

  // 验证图形验证码
  const stored = captchaStore.get(captchaKey);
  if (!stored || stored.expire < Date.now()) {
    return fail(res, "图形验证码已过期");
  }
  if (stored.text !== captchaCode.toLowerCase()) {
    return fail(res, "图形验证码错误");
  }
  captchaStore.delete(captchaKey);

  // 生成6位短信验证码
  const code = String(Math.floor(100000 + Math.random() * 900000));
  smsStore.set(mobile, {
    code,
    expire: Date.now() + 5 * 60 * 1000,
  });

  // 开发环境：控制台打印验证码
  console.log("========================================");
  console.log(`[SMS] 手机号: ${mobile}`);
  console.log(`[SMS] 验证码: ${code}`);
  console.log("========================================");

  success(res, null, "短信发送成功");
};

/**
 * 验证码登录
 * POST /api/passport/login
 */
exports.codeLogin = async (req, res) => {
  try {
    const { mobile, smsCode } = req.body.form || req.body || {};

    if (!mobile || !smsCode) {
      return fail(res, "手机号或验证码不能为空");
    }

    // 验证短信验证码（开发模式：000000 万能验证码）
    const stored = smsStore.get(mobile);
    const isDevCode = smsCode === "000000";

    if (!isDevCode) {
      if (!stored || stored.expire < Date.now()) {
        return fail(res, "验证码已过期");
      }
      if (stored.code !== smsCode) {
        return fail(res, "验证码错误");
      }
      smsStore.delete(mobile);
    }

    // 查找或创建用户
    let result = await query("SELECT * FROM users WHERE mobile = $1", [mobile]);
    let user;

    if (result.rows.length === 0) {
      const nickname = `用户${mobile.slice(-4)}`;
      result = await query(
        "INSERT INTO users (mobile, nickname) VALUES ($1, $2) RETURNING *",
        [mobile, nickname],
      );
      user = result.rows[0];
    } else {
      user = result.rows[0];
    }

    // 生成 token
    const token = generateToken({ userId: user.id, mobile: user.mobile });

    console.log("========================================");
    console.log(`[Login] 用户 ${mobile} 登录成功`);
    console.log(`[Login] userId: ${user.id}, token: ${token.slice(0, 20)}...`);
    console.log("========================================");

    success(res, {
      token,
      userId: String(user.id),
    });
  } catch (err) {
    console.error("登录失败:", err);
    fail(res, "登录失败");
  }
};
