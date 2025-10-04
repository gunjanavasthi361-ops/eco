import { Router } from "express";
import Product from "./models/Product.js";

const router = Router();

// GET /api/products
router.get("/", async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: "Failed to load products" });
  }
});

// POST /api/products (simple create)
router.post("/", async (req, res) => {
  try {
    const { name, price, image } = req.body;
    const product = await Product.create({ name, price, image });
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: "Failed to create product" });
  }
});

// POST /api/products/seed - seed default items
router.post("/seed", async (req, res) => {
  try {
    const count = await Product.countDocuments();
    if (count > 0) return res.json({ message: "Already seeded", count });

    const seeded = await Product.insertMany([
      { name: "Reusable Bamboo Bottle", price: 499, image: "https://via.placeholder.com/250" },
      { name: "Organic Cotton Tote Bag", price: 299, image: "https://via.placeholder.com/250" },
      { name: "Compostable Tableware", price: 399, image: "https://via.placeholder.com/250" },
      { name: "Eco-Friendly Notebook", price: 199, image: "https://via.placeholder.com/250" },
    ]);
    res.json({ message: "Seeded", count: seeded.length });
  } catch (err) {
    res.status(500).json({ message: "Failed to seed" });
  }
});

export default router;




