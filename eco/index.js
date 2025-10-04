import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

import productsRouter from "./products.js";
import authRouter from "./auth.js";
import usersRouter from "./users.js";
import ordersRouter from "./orders.js";


dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());


// Healthcheck
app.get("/api/health", (req, res) => {
  res.json({ ok: true, env: process.env.NODE_ENV || "development" });
});

// Serve static files (HTML, CSS, JS)
import path from "path";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(__dirname));

// Serve index.html for root
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});



// API routes
app.use("/api/products", productsRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/orders", ordersRouter);

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI ||  "mongodb+srv://gunjanavasthi361_db_user:gunjan%4010112005@cluster0.xtxw3xo.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

async function start() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
  } catch (err) {
    console.error("Failed to start server", err);
    process.exit(1);
  }
}

start();




