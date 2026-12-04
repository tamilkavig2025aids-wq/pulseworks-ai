
const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        action: {
            type: String,
            enum: [
                "task_created",
                "task_updated",
                "task_completed",
                "task_deleted",
                "message_sent"
            ],
            required: true
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 300
        },

        relatedTask: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Task",
            default: null
        }
    },
    {
        timestamps: true
    }
);

activitySchema.index({ createdAt: -1 });

module.exports = mongoose.model("Activity", activitySchema);
