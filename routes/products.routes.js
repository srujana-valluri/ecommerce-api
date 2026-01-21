const express = require("express");
const router = express.Router();
const { readDB } = require("../utils/db");

router.get("/", (req, res) => {
  const db = readDB();
  res.json({ products: db.products });
});

module.exports = router;
