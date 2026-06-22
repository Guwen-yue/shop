const { verifyToken } = require("../utils/token");
const { fail } = require("../utils/response");

module.exports = function (req, res, next) {
  const token = req.headers["access-token"] || req.headers["authorization"]?.replace("Bearer ", "");

  if (!token) {
    return fail(res, "请先登录", 401);
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return fail(res, "登录已过期，请重新登录", 401);
  }

  req.user = decoded;
  next();
};
