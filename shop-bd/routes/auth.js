const router = require("express").Router();
const { body } = require("express-validator");
const validate = require("../middleware/validate");
const ctrl = require("../controllers/authController");

router.get("/captcha/image", ctrl.getCaptcha);

router.post(
  "/captcha/sendSmsCaptcha",
  body("form.captchaCode").notEmpty().withMessage("图形验证码不能为空"),
  body("form.captchaKey").notEmpty().withMessage("验证码key不能为空"),
  body("form.mobile").notEmpty().withMessage("手机号不能为空"),
  validate,
  ctrl.sendSmsCode,
);

router.post(
  "/passport/login",
  body("form.mobile").notEmpty().withMessage("手机号不能为空"),
  body("form.smsCode").notEmpty().withMessage("短信验证码不能为空"),
  validate,
  ctrl.codeLogin,
);

module.exports = router;
