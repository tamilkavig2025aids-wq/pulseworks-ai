const dotenv = require("dotenv");
dotenv.config();

const connectDB = require("./config/db");
const { server } = require("./app");

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await connectDB();

        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log("AI Task Auto-Summarizer route registered");
            console.log("Socket.io server initialized");
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();