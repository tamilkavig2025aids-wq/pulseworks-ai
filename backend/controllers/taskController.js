
const Task = require("../models/Task");

// Create Task
const createTask = async (req, res, next) => {
    try {
        const {
            title,
            description,
            priority,
            status,
            dueDate,
            attachment
        } = req.body;

        if (!title || !description) {
            return res.status(400).json({
                success: false,
                message: "Title and description are required"
            });
        }

        // Task owner is always the logged-in user
        const task = await Task.create({
            title,
            description,
            priority,
            status,
            dueDate,
            attachment,
            user: req.user._id
        });

        res.status(201).json({
            success: true,
            message: "Task created successfully",
            data: task
        });
    } catch (error) {
        next(error);
    }
};

// Get All Tasks
const getTasks = async (req, res, next) => {
    try {
        const filter = req.user.role === "admin"
            ? {}
            : { user: req.user._id };

        const tasks = await Task.find(filter)
            .populate("user", "name email");

        res.status(200).json({
            success: true,
            count: tasks.length,
            data: tasks
        });
    } catch (error) {
        next(error);
    }
};

// Get Task By ID
const getTaskById = async (req, res, next) => {
    try {
        const filter = req.user.role === "admin"
            ? { _id: req.params.id }
            : { _id: req.params.id, user: req.user._id };

        const task = await Task.findOne(filter)
            .populate("user", "name email");

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            data: task
        });
    } catch (error) {
        next(error);
    }
};

// Update Task
const updateTask = async (req, res, next) => {
    try {
        const allowedFields = [
            "title",
            "description",
            "priority",
            "status",
            "dueDate",
            "attachment"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        const filter = req.user.role === "admin"
            ? { _id: req.params.id }
            : { _id: req.params.id, user: req.user._id };

        const task = await Task.findOneAndUpdate(
            filter,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task updated successfully",
            data: task
        });
    } catch (error) {
        next(error);
    }
};

// Delete Task
const deleteTask = async (req, res, next) => {
    try {
        const filter = req.user.role === "admin"
            ? { _id: req.params.id }
            : { _id: req.params.id, user: req.user._id };

        const task = await Task.findOneAndDelete(filter);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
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
    deleteTask
};
