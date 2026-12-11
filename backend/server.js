require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const authRoutes = require("./routes/authRoutes");
const stockMovementRoutes = require("./routes/stockMovementRoutes");
const errorMiddleware = require("./middleware/errorMiddleware");
const profileRoutes = require("./routes/profileRoutes");
const staffRoutes = require("./routes/staffRoutes");
const path = require('path');
// Create Express application
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// Health check API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "StockFlow API is running!",
  });
});

// Product APIs
app.use("/api/products", productRoutes);

// Order APIs
app.use("/api/orders", orderRoutes);

// Auth APIs
app.use("/api/auth", authRoutes);

// Stock Movement APIs
app.use("/api/stock-movements", stockMovementRoutes);

// Profile APIs
app.use("/api/profile", profileRoutes);

// Staff Management APIs
app.use("/api/staff", staffRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
});

// Centralized error handling
app.use(errorMiddleware);

// Start server after database connection
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
