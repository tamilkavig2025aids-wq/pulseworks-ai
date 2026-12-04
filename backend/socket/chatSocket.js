
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const Message = require("../models/Message");
const { createWorkspaceNotifications } = require("../services/notificationService");
const Notification = require("../models/Notification");
const getTokenFromCookie = (cookieHeader) => {
    if (!cookieHeader) return null;

    const cookies = cookieHeader.split(";");

    const tokenCookie = cookies.find((cookie) =>
        cookie.trim().startsWith("token=")
    );

    if (!tokenCookie) return null;

    return decodeURIComponent(tokenCookie.trim().substring(6));
};

const initializeChatSocket = (io) => {

    // Authenticate socket connection using JWT cookie
    io.use(async (socket, next) => {
        try {
            const cookieHeader = socket.handshake.headers.cookie;
            const token = getTokenFromCookie(cookieHeader);

            if (!token) {
                return next(new Error("Authentication required"));
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            const user = await User.findById(decoded.id).select("-password");

            if (!user) {
                return next(new Error("User not found"));
            }

            socket.user = user;
            next();

        } catch (error) {
            next(new Error("Invalid or expired authentication token"));
        }
    });


    io.on("connection", (socket) => {

        const userId = socket.user._id.toString();

        console.log(`Connected: ${socket.user.name}`);

        // Join personal room
        socket.join(userId);


        // SEND MESSAGE
        socket.on("send_message", async (data, callback) => {
            try {
                const { receiverId, message } = data || {};

                if (
                    !receiverId ||
                    !mongoose.Types.ObjectId.isValid(receiverId)
                ) {
                    throw new Error("Invalid receiver ID");
                }

                if (receiverId === userId) {
                    throw new Error("You cannot message yourself");
                }

                if (
                    typeof message !== "string" ||
                    !message.trim() ||
                    message.trim().length > 2000
                ) {
                    throw new Error("Message must contain 1-2000 characters");
                }

                const receiver = await User.findById(receiverId);

                if (!receiver) {
                    throw new Error("Receiver not found");
                }

                // Save message in MongoDB
                const newMessage = await Message.create({
                    sender: socket.user._id,
                    receiver: receiver._id,
                    message: message.trim()
                });

                const populatedMessage = await Message.findById(newMessage._id)
                    .populate("sender", "name email")
                    .populate("receiver", "name email");

                const response = populatedMessage.toObject();

                // Send message to receiver
                io.to(receiverId.toString()).emit(
                    "new_message",
                    response
                );

                // Send to sender's other connected devices/tabs
                io.to(userId).emit(
                    "message_sent",
                    response
                );

                // Create and deliver notification
                const notification = await Notification.create({
                    recipient: receiver._id,
                    sender: socket.user._id,
                    type: "new_message",
                    message: `New message from ${socket.user.name}`
                });

                const populatedNotification = await Notification.findById(
                    notification._id
                ).populate("sender", "name email");

                io.to(receiverId.toString()).emit(
                    "new_notification",
                    populatedNotification
                );

                if (typeof callback === "function") {
                    callback({
                        success: true,
                        message: "Message sent successfully",
                        data: response
                    });
                }

            } catch (error) {
                console.error("Send message error:", error.message);

                if (typeof callback === "function") {
                    callback({
                        success: false,
                        message: error.message
                    });
                }
            }
        });


        socket.on("disconnect", () => {
            console.log(`Disconnected: ${socket.user.name}`);
        });

    });
};

module.exports = initializeChatSocket;
