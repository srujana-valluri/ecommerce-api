const express = require("express");

const productsRoutes = require("./routes/products.routes.js");
const ordersRoutes = require("./routes/orders.routes.js");
const analyticsRoutes = require("./routes/analytics.routes.js");

const app = express();
app.use(express.json());

app.use("/products", productsRoutes);
app.use("/orders", ordersRoutes);
app.use("/analytics", analyticsRoutes);

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
