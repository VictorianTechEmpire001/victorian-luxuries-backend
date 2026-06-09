const express = require("express");
const router = express.Router();
const {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
} = require("../controllers/orderController");
const { verifyAdmin } = require("../middleware/authMiddleware");

router.post("/", createOrder);
router.get('/', getAllOrders)
router.get("/:id", verifyAdmin, getOrderById);
router.put("/:id/status", updateOrderStatus);

module.exports = router;