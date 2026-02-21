/**
 * index.js – Express server entry point for Memory Vault.
 *
 * • Connects to MongoDB via Mongoose
 * • Serves uploaded files statically
 * • Mounts API routes
 */

require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const capsuleRoutes = require("./routes/capsuleRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// Serve uploaded files
app.use("/uploads", express.static(uploadsDir));

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
app.use("/", capsuleRoutes);

// Health-check
app.get("/health", (_req, res) => res.json({ status: "ok" }));

// ---------------------------------------------------------------------------
// MongoDB connection & server start
// ---------------------------------------------------------------------------
async function startServer() {
  let mongoUri = process.env.MONGODB_URI;

  try {
    // Try connecting to the configured MongoDB URI first
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000, // fail fast if not reachable
    });
    console.log("✅ Connected to MongoDB");
  } catch (_err) {
    // Fallback: spin up an in-memory MongoDB (great for hackathon / demo)
    console.log("⚠️  Local MongoDB not reachable. Starting in-memory database…");
    const { MongoMemoryServer } = require("mongodb-memory-server");
    const mongod = await MongoMemoryServer.create();
    mongoUri = mongod.getUri();
    await mongoose.connect(mongoUri);
    console.log("✅ Connected to in-memory MongoDB");
  }

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("❌ Server failed to start:", err.message);
  process.exit(1);
});
