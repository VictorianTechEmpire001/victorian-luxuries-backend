const express = require("express");
const router = express.Router();
const {
  sendMessage,
  getAllMessages,
  markAsRead,
  deleteMessage,
} = require("../controllers/contactController");
const { verifyAdmin } = require("../middleware/authMiddleware");

router.post("/", sendMessage);
router.get('/', getAllMessages)
router.put("/:id/read", markAsRead);
router.delete("/:id", verifyAdmin, deleteMessage);

module.exports = router;