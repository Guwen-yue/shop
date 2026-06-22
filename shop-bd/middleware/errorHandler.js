module.exports = function (err, req, res, next) {
  console.error(`[Error] ${req.method} ${req.url}:`, err.message);
  res.status(err.status || 500).json({
    status: err.status || 500,
    message: err.message || "服务器内部错误",
    data: null,
  });
};
