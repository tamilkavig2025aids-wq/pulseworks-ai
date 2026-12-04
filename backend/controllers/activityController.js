
const Activity = require("../models/Activity");

// Get recent workspace activities
const getActivities = async (req, res) => {
    try {
        const activities = await Activity.find()
            .populate("user", "name email")
            .populate("relatedTask", "title")
            .sort({ createdAt: -1 })
            .limit(50);

        return res.status(200).json({
            success: true,
            count: activities.length,
            activities
        });

    } catch (error) {
        console.error("Get activities error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve activities"
        });
    }
};

// Create workspace activity
const createActivity = async ({
    userId,
    action,
    description,
    relatedTask = null
}) => {
    try {
        const activity = await Activity.create({
            user: userId,
            action,
            description,
            relatedTask
        });

        const populatedActivity = await Activity.findById(activity._id)
            .populate("user", "name email")
            .populate("relatedTask", "title");

        return populatedActivity;

    } catch (error) {
        console.error("Create activity error:", error.message);
        throw error;
    }
};

module.exports = {
    getActivities,
    createActivity
};
