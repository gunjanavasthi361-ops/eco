import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "./models/User.js";

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";

function createToken(user) {
  return jwt.sign({ sub: user._id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: "7d" });
}

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Missing fields" });
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: "Email already registered" });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });
    const token = createToken(user);
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });
    const token = createToken(user);
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: "Login failed" });
  }
});

router.get("/me", async (req, res) => {
  try {
    const header = req.headers.authorization || "";
    const parts = header.split(" ");
    if (parts[0] !== "Bearer" || !parts[1]) return res.status(401).json({ message: "Unauthorized" });
    const decoded = jwt.verify(parts[1], JWT_SECRET);
    const user = await User.findById(decoded.sub).select("name email");
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    res.json({ id: user._id, name: user.name, email: user.email });
  } catch (err) {
    res.status(401).json({ message: "Unauthorized" });
  }
});

export default router;








