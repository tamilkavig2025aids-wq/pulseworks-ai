const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const connectDB = require("./config/db");

const taskRoutes = require("./routes/taskRoutes");
const userRoutes = require("./routes/userRoutes");
const uploadRoutes = require("./routes/uploadRoutes");

const errorMiddleware = require("./middleware/errorMiddleware");
const sanitizeMiddleware = require("./middleware/sanitizeMiddleware");

const app = express();
app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);
// Security headers
app.use(helmet());

// CORS configuration
app.use(cors({
    origin: process.env.FRONTEND_URL,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Parse JSON data
app.use(express.json({ limit: "10kb" }));
app.use(sanitizeMiddleware);

// Home route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "PulseWorks Backend API is running"
    });
});

// Task API routes
app.use("/api/tasks", taskRoutes);

// User API routes
app.use("/api/users", userRoutes);

// Upload API routes
app.use("/api/uploads", uploadRoutes);

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// Global error middleware
app.use(errorMiddleware);

// Start server
const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
