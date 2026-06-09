const express = require("express");
const router = express.Router();
const {
  getAllProducts,
  getProductsByCategory,
  getProductById,
  addProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { verifyAdmin } = require("../middleware/authMiddleware");

router.get("/", getAllProducts);
router.get("/id/:id", getProductById);
router.get("/:category", getProductsByCategory);
router.post("/", verifyAdmin, addProduct);
router.put("/:id", verifyAdmin, updateProduct);
router.delete("/:id", verifyAdmin, deleteProduct);

module.exports = router;