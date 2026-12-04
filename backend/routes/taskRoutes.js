
const express = require("express");
const router = express.Router();

const {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask,
    addTaskComment
} = require("../controllers/taskController");

const { protect } = require("../middleware/authMiddleware");

// All task routes require authentication
router.use(protect);

// Create and send a task
router.post("/", createTask);

// Get tasks visible to the logged-in user
router.get("/", getTasks);

// Add a comment or reply to a task
router.post("/:id/comments", addTaskComment);

// Get one task
router.get("/:id", getTaskById);

// Update task
router.put("/:id", updateTask);

// Delete task
router.delete("/:id", deleteTask);

module.exports = router;
