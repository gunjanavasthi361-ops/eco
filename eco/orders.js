import { Router } from "express";
import jwt from "jsonwebtoken";
import Order from "./models/Order.js";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";

function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const parts = header.split(" ");
  if (parts[0] !== "Bearer" || !parts[1]) return res.status(401).json({ message: "Unauthorized" });
  try {
    req.user = jwt.verify(parts[1], JWT_SECRET);
    next();
  } catch (e) {
    return res.status(401).json({ message: "Unauthorized" });
  }
}

router.post("/", auth, async (req, res) => {
  try {
    const { items, delivery, paymentMethod } = req.body;
    if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ message: "No items" });
    if (!paymentMethod) return res.status(400).json({ message: "Payment method required" });
    const totalAmount = items.reduce((sum, it) => sum + (it.price * (it.quantity || 1)), 0);
    const order = await Order.create({ user: req.user.sub, items, delivery, paymentMethod, totalAmount });
    res.status(201).json({ id: order._id });
  } catch (e) {
    res.status(500).json({ message: "Failed to create order" });
  }
});

// Get current user's orders
router.get("/my", auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.sub })
      .sort({ createdAt: -1 })
      .lean();
    const mapped = orders.map(o => ({
      id: o._id,
      _id: o._id,
      items: o.items || [],
      status: o.status || "placed",
      totalAmount: o.totalAmount || 0,
      createdAt: o.createdAt
    }));
    res.json(mapped);
  } catch (e) {
    res.status(500).json({ message: "Failed to load orders" });
  }
});

export default router;






