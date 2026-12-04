
const User = require("../models/User");

// Remove password from user response
const safeUserData = (user) => {
    const userData = user.toObject();
    delete userData.password;
    return userData;
};

// Create User (Admin only)
const createUser = async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        if (role && !["member", "admin"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role. Use member or admin"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered"
            });
        }

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password,
            role: role || "member"
        });

        res.status(201).json({
            success: true,
            message: "User created successfully",
            data: safeUserData(user)
        });

    } catch (error) {
        next(error);
    }
};

// Get All Users (Admin only)
const getUsers = async (req, res, next) => {
    try {
        const users = await User.find();

        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });

    } catch (error) {
        next(error);
    }
};

// Get User By ID (Admin only)
const getUserById = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            data: user
        });

    } catch (error) {
        next(error);
    }
};

// Update User (Admin only)
const updateUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Prevent admin from changing their own role
        if (
            String(user._id) === String(req.user._id) &&
            req.body.role !== undefined &&
            req.body.role !== user.role
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot change your own role"
            });
        }

        if (req.body.name !== undefined) {
            user.name = req.body.name.trim();
        }

        if (req.body.email !== undefined) {
            user.email = req.body.email.trim().toLowerCase();
        }

        if (req.body.password !== undefined) {
            if (req.body.password.length < 8) {
                return res.status(400).json({
                    success: false,
                    message: "Password must contain at least 8 characters"
                });
            }

            user.password = req.body.password;
        }

        if (req.body.role !== undefined) {
            if (!["member", "admin"].includes(req.body.role)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid role. Use member or admin"
                });
            }

            user.role = req.body.role;
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: "User updated successfully",
            data: safeUserData(user)
        });

    } catch (error) {
        next(error);
    }
};

// Delete User (Admin only)
const deleteUser = async (req, res, next) => {
    try {
        // Prevent admin from deleting their own account
        if (String(req.params.id) === String(req.user._id)) {
            return res.status(403).json({
                success: false,
                message: "You cannot delete your own account"
            });
        }

        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "User deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};

// Get the opposite role for one-to-one Admin-Member collaboration
const getChatContacts = async (req, res, next) => {
    try {
        const oppositeRole =
            req.user.role === "admin" ? "member" : "admin";

        const users = await User.find({
            _id: { $ne: req.user._id },
            role: oppositeRole
        })
            .select("_id name email role")
            .sort({ name: 1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: users.length,
            users
        });
    } catch (error) {
        return next(error);
    }
};


module.exports = {
    createUser,
    getUsers,
    getUserById,
    updateUser,
    deleteUser,
    getChatContacts
};
