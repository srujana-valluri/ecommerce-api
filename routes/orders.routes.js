const express = require("express");
const router = express.Router();
const { readDB, writeDB } = require("../utils/db");

/* CREATE ORDER */
router.post("/", (req, res) => {
  const { productId, quantity } = req.body;
  const db = readDB();

  const product = db.products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ message: "Product not found" });

  if (product.stock === 0 || quantity > product.stock) {
    return res.status(400).json({ message: "Insufficient stock" });
  }

  const order = {
    id: db.orders.length + 1,
    productId,
    quantity,
    totalAmount: product.price * quantity,
    status: "placed",
    createdAt: new Date().toISOString().split("T")[0]
  };

  product.stock -= quantity;
  db.orders.push(order);

  writeDB(db);
  res.status(201).json({ message: "Order created", order });
});

/* GET ALL ORDERS */
router.get("/", (req, res) => {
  const db = readDB();
  res.json({ orders: db.orders });
});

/* CANCEL ORDER */
router.delete("/:orderId", (req, res) => {
  const db = readDB();
  const order = db.orders.find(o => o.id === Number(req.params.orderId));

  if (!order) return res.status(404).json({ message: "Order not found" });
  if (order.status === "cancelled")
    return res.status(400).json({ message: "Already cancelled" });

  const today = new Date().toISOString().split("T")[0];
  if (order.createdAt !== today)
    return res.status(400).json({ message: "Cancellation window expired" });

  order.status = "cancelled";

  const product = db.products.find(p => p.id === order.productId);
  product.stock += order.quantity;

  writeDB(db);
  res.json({ message: "Order cancelled" });
});

/* CHANGE STATUS */
router.patch("/change-status/:orderId", (req, res) => {
  const { status } = req.body;
  const db = readDB();

  const order = db.orders.find(o => o.id === Number(req.params.orderId));
  if (!order) return res.status(404).json({ message: "Order not found" });

  if (order.status === "cancelled" || order.status === "delivered") {
    return res.status(400).json({ message: "Cannot change status" });
  }

  const flow = { placed: "shipped", shipped: "delivered" };
  if (flow[order.status] !== status)
    return res.status(400).json({ message: "Invalid status transition" });

  order.status = status;
  writeDB(db);

  res.json({ message: "Status updated", order });
});

module.exports = router;
