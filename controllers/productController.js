const { db } = require("../config/firebase");

const getAllProducts = async (req, res) => {
  try {
    const snapshot = await db
      .collection("products")
      .orderBy("createdAt", "desc")
      .get();
    const products = snapshot.docs.map((doc) => ({
      id: doc.id, ...doc.data(),
    }));
    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};

const getProductsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const snapshot = await db
      .collection("products")
      .where("category", "==", category.toLowerCase())
      .orderBy("createdAt", "desc")
      .get();
    const products = snapshot.docs.map((doc) => ({
      id: doc.id, ...doc.data(),
    }));
    return res.status(200).json({
      success: true,
      category,
      count: products.length,
      products,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch products by category",
    });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const doc = await db.collection("products").doc(id).get();
    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }
    return res.status(200).json({
      success: true,
      product: { id: doc.id, ...doc.data() },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch product",
    });
  }
};

const addProduct = async (req, res) => {
  try {
    const { name, description, price, category, imageUrl, stock, brand } = req.body;
    if (!name || !price || !category) {
      return res.status(400).json({
        success: false,
        message: "Product name, price, and category are required",
      });
    }
    const product = {
      name: name.trim(),
      description: description ? description.trim() : "",
      price: parseFloat(price),
      category: category.trim().toLowerCase(),
      imageUrl: imageUrl || "",
      brand: brand ? brand.trim() : "",
      stock: stock ? parseInt(stock) : 0,
      isNewArrival: true,
      createdAt: new Date().toISOString(),
    };
    const docRef = await db.collection("products").add(product);
    return res.status(201).json({
      success: true,
      message: "Product added successfully",
      productId: docRef.id,
      product: { id: docRef.id, ...product },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to add product",
    });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body, updatedAt: new Date().toISOString() };
    await db.collection("products").doc(id).update(updates);
    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    await db.collection("products").doc(id).delete();
    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete product",
    });
  }
};

module.exports = {
  getAllProducts,
  getProductsByCategory,
  getProductById,
  addProduct,
  updateProduct,
  deleteProduct,
};