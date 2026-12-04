
const mongoose = require("mongoose");
const Task = require("../models/Task");
const User = require("../models/User");

const { createActivity } = require("./activityController");
const {
    createWorkspaceNotifications
} = require("../services/notificationService");

// Save activity and notify workspace
const recordTaskActivity = async (
    req,
    userId,
    action,
    description,
    taskId
) => {
    try {
        const activity = await createActivity({
            userId,
            action,
            description,
            relatedTask: taskId
        });

        const io = req.app.get("io");

        if (io) {
            io.emit("new_activity", activity);
        }

        await createWorkspaceNotifications({
            senderId: userId,
            type: action,
            message: description,
            relatedActivity: activity._id,
            io
        });
    } catch (error) {
        console.error("Task activity error:", error.message);
    }
};

// Check whether the logged-in user belongs to this task
const getReferenceId = (value) => {
    if (!value) return "";
    return String(value._id || value);
};

const isTaskParticipant = (task, userId) => {
    const id = getReferenceId(userId);

    return (
        getReferenceId(task.createdBy) === id ||
        getReferenceId(task.assignedTo) === id ||
        getReferenceId(task.user) === id
    );
};

// Populate task details
const populateTask = async (taskId) => {
    return Task.findById(taskId)
        .populate("user", "name email role")
        .populate("createdBy", "name email role")
        .populate("assignedTo", "name email role")
        .populate("comments.sender", "name email role");
};

// CREATE TASK OR SEND TASK TO ANOTHER USER
const createTask = async (req, res, next) => {
    try {
        const {
            title,
            description,
            priority,
            dueDate,
            attachment,
            assignedTo,
            receiverId
        } = req.body;

        if (!title || !description) {
            return res.status(400).json({
                success: false,
                message: "Title and description are required"
            });
        }

        // Support both assignedTo and receiverId
        const targetId = assignedTo || receiverId || req.user._id;

        if (!mongoose.Types.ObjectId.isValid(String(targetId))) {
            return res.status(400).json({
                success: false,
                message: "Invalid receiver ID"
            });
        }

        const receiver = await User.findById(targetId);

        if (!receiver) {
            return res.status(404).json({
                success: false,
                message: "Receiver not found"
            });
        }

        // Admin sends to a member; member sends to an admin
        if (String(targetId) !== String(req.user._id)) {
            if (req.user.role === "admin" && receiver.role !== "member") {
                return res.status(403).json({
                    success: false,
                    message: "Admin can assign tasks to members"
                });
            }

            if (req.user.role !== "admin" && receiver.role !== "admin") {
                return res.status(403).json({
                    success: false,
                    message: "Members can send tasks to an admin"
                });
            }
        }

        const task = await Task.create({
            title,
            description,
            priority: priority || "Medium",
            status: "Pending",
            dueDate,
            attachment: attachment || "",
            user: targetId,
            createdBy: req.user._id,
            assignedTo: targetId
        });

        const populatedTask = await populateTask(task._id);

        await recordTaskActivity(
            req,
            req.user._id,
            "task_created",
            `${req.user.name} sent a task: ${task.title}`,
            task._id
        );

        // Notify the receiver privately in real time
        const io = req.app.get("io");

        if (io && String(targetId) !== String(req.user._id)) {
            io.to(String(targetId)).emit(
                "task_received",
                populatedTask
            );
        }

        return res.status(201).json({
            success: true,
            message: "Task sent successfully",
            task: populatedTask
        });
    } catch (error) {
        next(error);
    }
};

// GET TASKS VISIBLE TO CURRENT USER
const getTasks = async (req, res, next) => {
    try {
        const currentUserId = req.user._id;

        const filter = {
            $or: [
                { createdBy: currentUserId },
                { assignedTo: currentUserId },
                { user: currentUserId }
            ]
        };

        // Admin can also see older workspace tasks
        if (req.user.role === "admin") {
            filter.$or.push({
                createdBy: { $exists: false },
                assignedTo: { $exists: false }
            });
        }

        const tasks = await Task.find(filter)
            .populate("user", "name email role")
            .populate("createdBy", "name email role")
            .populate("assignedTo", "name email role")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: tasks.length,
            tasks
        });
    } catch (error) {
        next(error);
    }
};

// GET ONE TASK
const getTaskById = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const task = await populateTask(req.params.id);

        if (!task || !isTaskParticipant(task, req.user._id)) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        return res.status(200).json({
            success: true,
            task
        });
    } catch (error) {
        next(error);
    }
};

// UPDATE TASK
const updateTask = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const task = await Task.findById(req.params.id);

        if (!task || !isTaskParticipant(task, req.user._id)) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        const allowedFields = [
            "title",
            "description",
            "priority",
            "status",
            "dueDate",
            "attachment"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided"
            });
        }

        Object.assign(task, updates);
        await task.save();

        const populatedTask = await populateTask(task._id);

        await recordTaskActivity(
            req,
            req.user._id,
            task.status === "Completed"
                ? "task_completed"
                : "task_updated",
            `Updated task: ${task.title}`,
            task._id
        );

        const io = req.app.get("io");

        if (io) {
            const participants = [
                String(task.createdBy || task.user),
                String(task.assignedTo || task.user)
            ];

            [...new Set(participants)].forEach((id) => {
                io.to(id).emit("task_updated", populatedTask);
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task updated successfully",
            task: populatedTask
        });
    } catch (error) {
        next(error);
    }
};

// ADD COMMENT OR REPLY TO A TASK
const addTaskComment = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const { message } = req.body;

        if (
            typeof message !== "string" ||
            !message.trim() ||
            message.trim().length > 2000
        ) {
            return res.status(400).json({
                success: false,
                message: "Comment must contain 1-2000 characters"
            });
        }

        const task = await Task.findById(req.params.id);

        if (!task || !isTaskParticipant(task, req.user._id)) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        task.comments.push({
            sender: req.user._id,
            message: message.trim()
        });

        await task.save();

        const populatedTask = await populateTask(task._id);
        const newComment =
            populatedTask.comments[populatedTask.comments.length - 1];

        const io = req.app.get("io");

        if (io) {
            const participants = [
                String(task.createdBy || task.user),
                String(task.assignedTo || task.user)
            ];

            [...new Set(participants)].forEach((id) => {
                io.to(id).emit("task_comment", {
                    taskId: task._id,
                    comment: newComment
                });
            });
        }

        return res.status(201).json({
            success: true,
            message: "Comment added successfully",
            comment: newComment,
            task: populatedTask
        });
    } catch (error) {
        next(error);
    }
};

// DELETE TASK
const deleteTask = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const task = await Task.findById(req.params.id);

        if (!task || !isTaskParticipant(task, req.user._id)) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        // Only creator or admin can delete
        if (
            String(task.createdBy || task.user) !== String(req.user._id) &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot delete this task"
            });
        }

        await Task.findByIdAndDelete(task._id);

        await recordTaskActivity(
            req,
            req.user._id,
            "task_deleted",
            `Deleted task: ${task.title}`,
            task._id
        );

        return res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask,
    addTaskComment
};
