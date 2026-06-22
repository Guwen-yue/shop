function success(res, data = null, message = "ok") {
  return res.json({ status: 200, message, data });
}

function fail(res, message = "操作失败", status = 500) {
  return res.json({ status, message, data: null });
}

module.exports = { success, fail };
