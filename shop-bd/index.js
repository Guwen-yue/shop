require("dotenv").config();
const express = require("express");
const corsMiddleware = require("./middleware/cors");
const errorHandler = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(corsMiddleware);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", require("./routes/auth"));
app.use("/api", require("./routes/user"));
app.use("/api", require("./routes/home"));
app.use("/api", require("./routes/category"));
app.use("/api", require("./routes/product"));
app.use("/api", require("./routes/cart"));
app.use("/api", require("./routes/address"));
app.use("/api", require("./routes/order"));
app.use("/api", require("./routes/search"));

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "shop-bd 服务运行中" });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`
  ========================================
    shop-bd 后端服务已启动
    地址: http://localhost:${PORT}
    数据库: ${process.env.DB_NAME}
  ========================================
  `);
});
