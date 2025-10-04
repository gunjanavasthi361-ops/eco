import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "./models/User.js";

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

router.get("/me/delivery", auth, async (req, res) => {
  const user = await User.findById(req.user.sub).select("delivery");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user.delivery || {});
});

router.put("/me/delivery", auth, async (req, res) => {
  const update = { delivery: req.body };
  const user = await User.findByIdAndUpdate(req.user.sub, update, { new: true, upsert: false }).select("delivery");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user.delivery || {});
});

export default router;








