const express = require("express");
const router = express.Router();
const {
  subscribe,
  getAllSubscribers,
  deleteSubscriber,
} = require("../controllers/subscriberController");
const { verifyAdmin } = require("../middleware/authMiddleware");

router.post("/", subscribe);
router.get('/', getAllSubscribers)
router.delete("/:id", verifyAdmin, deleteSubscriber);

module.exports = router;