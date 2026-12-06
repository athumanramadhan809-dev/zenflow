import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 10000;

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL,
]
  .filter(Boolean)
  .map((url) => url.trim().replace(/\/+$/, ""));

const corsOptions = {
  origin(origin, callback) {
    // Ruhusu maombi yasiyo na origin (mfano health checks, Postman, server-to-server)
    if (!origin) {
      return callback(null, true);
    }

    const cleanOrigin = origin.trim().replace(/\/+$/, "");
    const isVercelPreview = /^https:\/\/[a-zA-Z0-9-]+\.vercel\.app$/.test(
      cleanOrigin
    );

    if (allowedOrigins.includes(cleanOrigin) || isVercelPreview) {
      return callback(null, true);
    }

    const corsError = new Error(`Not allowed by CORS: ${cleanOrigin}`);
    corsError.statusCode = 403;
    return callback(corsError);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "zenflow-api",
    message: "ZenFlow API is running",
  });
});

// Routes za authentication (/api/auth/register, /api/auth/login, /api/auth/forgot-password, /api/auth/google...)
app.use("/api/auth", authRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler (inazuia "Unhandled error" crash)
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || err.status || 500;
  console.error("Server error:", err.message);

  res.status(statusCode).json({
    message: err.message || "Internal server error",
  });
});

async function startServer() {
  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;

  if (!mongoUri) {
    console.error("Missing MONGO_URI environment variable");
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log(`Connected to MongoDB: ${mongoose.connection.name}`);

    app.listen(PORT, () => {
      console.log(`ZenFlow server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

startServer();