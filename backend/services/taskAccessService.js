const Task = require("../models/Task");

const getTaskForParticipant = async (taskId, userId) => {
    if (!taskId || !userId) {
        return null;
    }

    const task = await Task.findById(taskId);

    if (!task) {
        return null;
    }

    const userIdString = userId.toString();

    const isParticipant = [
        task.user,
        task.createdBy,
        task.assignedTo
    ].some(
        (participant) =>
            participant &&
            participant.toString() === userIdString
    );

    return isParticipant ? task : null;
};

module.exports = getTaskForParticipant;
