
const Notification = require("../models/Notification");
const User = require("../models/User");

const createWorkspaceNotifications = async ({
    senderId,
    type,
    message,
    relatedActivity = null,
    io
}) => {
    try {
        // Find all users except the person who performed the action
        const users = await User.find({
            _id: { $ne: senderId }
        }).select("_id");

        if (users.length === 0) {
            return [];
        }

        // Create notifications in MongoDB
        const notifications = await Notification.insertMany(
            users.map((user) => ({
                recipient: user._id,
                sender: senderId,
                type,
                message,
                relatedActivity
            }))
        );

        // Send real-time notifications to each recipient
        if (io) {
            notifications.forEach((notification) => {
                io.to(notification.recipient.toString()).emit(
                    "new_notification",
                    notification
                );
            });
        }

        return notifications;

    } catch (error) {
        console.error("Notification service error:", error.message);
        throw error;
    }
};

module.exports = { createWorkspaceNotifications };
