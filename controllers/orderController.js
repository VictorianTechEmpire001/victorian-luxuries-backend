const { db } = require("../config/firebase");

const createOrder = async (req, res) => {
  try {
    const { name, email, phone, address, city, state, items, total } = req.body;
    if (!name || !email || !phone || !address || !city || !state) {
      return res.status(400).json({
        success: false,
        message: "All shipping details are required",
      });
    }
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Order must contain at least one item",
      });
    }
    const order = {
      name, email, phone, address, city, state, items,
      total: parseFloat(total),
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    const docRef = await db.collection("orders").add(order);
    return res.status(201).json({
      success: true,
      message: "Order placed successfully! 👑",
      orderId: docRef.id,
      order: { id: docRef.id, ...order },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to place order. Please try again.",
    });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const snapshot = await db
      .collection("orders")
      .orderBy("createdAt", "desc")
      .get();
    const orders = snapshot.docs.map((doc) => ({
      id: doc.id, ...doc.data(),
    }));
    const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
    return res.status(200).json({
      success: true,
      count: orders.length,
      totalRevenue: parseFloat(totalRevenue.toFixed(2)),
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
};

const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const doc = await db.collection("orders").doc(id).get();
    if (!doc.exists) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    return res.status(200).json({
      success: true,
      order: { id: doc.id, ...doc.data() },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch order" });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const validStatuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: `Status must be one of: ${validStatuses.join(", ")}` });
    }
    await db.collection("orders").doc(id).update({
      status, updatedAt: new Date().toISOString(),
    });
    return res.status(200).json({ success: true, message: `Order status updated to "${status}"` });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update order status" });
  }
};

module.exports = { createOrder, getAllOrders, getOrderById, updateOrderStatus };