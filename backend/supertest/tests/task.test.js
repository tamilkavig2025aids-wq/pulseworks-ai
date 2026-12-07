process.env.DOTENV_CONFIG_QUIET = "true";
process.env.OPENAI_API_KEY = "test-openai-key";
process.env.JWT_SECRET = "pulseworks-test-secret";

jest.mock("../../models/User", () => ({
    findById: jest.fn()
}));

jest.mock("../../models/Task", () => ({
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndDelete: jest.fn(),
    create: jest.fn()
}));
jest.mock("../../controllers/activityController", () => ({
    createActivity: jest.fn().mockResolvedValue({}),
    getActivities: jest.fn()
}));

jest.mock("../../services/notificationService", () => ({
    createWorkspaceNotifications: jest.fn().mockResolvedValue({})
}));

const request = require("supertest");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const User = require("../../models/User");
const Task = require("../../models/Task");
const { app } = require("../../app");

const userId = new mongoose.Types.ObjectId();
const taskId = new mongoose.Types.ObjectId();

const testUser = {
    _id: userId,
    name: "Test Member",
    email: "member@example.com",
    role: "member"
};

const testTask = {
    _id: taskId,
    title: "Test Task",
    description: "Test task description",
    priority: "Medium",
    status: "Pending",
    user: testUser,
    createdBy: userId,
    assignedTo: userId,
    save: jest.fn().mockResolvedValue(true)
};
const mockPopulateTask = () => {
    const query = {
        populate: jest.fn()
    };

    query.populate.mockReturnValue(query);
    query.then = (resolve, reject) =>
        Promise.resolve(testTask).then(resolve, reject);

    return query;
};

const token = jwt.sign(
    { id: userId.toString() },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
);

describe("Task CRUD API", () => {

    beforeEach(() => {
        jest.clearAllMocks();

        User.findById.mockReturnValue({
            select: jest.fn().mockResolvedValue(testUser)
        });
    });

    test("GET /api/tasks should return 200", async () => {
        Task.find.mockReturnValue({
            populate: jest.fn().mockReturnThis(),
            sort: jest.fn().mockResolvedValue([testTask])
        });

        const response = await request(app)
            .get("/api/tasks")
            .set("Cookie", `token=${token}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.tasks).toBeDefined();
    });

    test("POST /api/tasks should reject missing title", async () => {
        const response = await request(app)
            .post("/api/tasks")
            .set("Cookie", `token=${token}`)
            .send({
                description: "Task description"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("POST /api/tasks should create a task", async () => {
        Task.create.mockResolvedValue(testTask);
        Task.findById.mockImplementation(() => mockPopulateTask());

        const response = await request(app)
            .post("/api/tasks")
            .set("Cookie", `token=${token}`)
            .send({
                title: "Test Task",
                description: "Test task description"
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);
        expect(Task.create).toHaveBeenCalled();
    });

    test("GET /api/tasks/:id should reject invalid task ID", async () => {
        const response = await request(app)
            .get("/api/tasks/invalid-id")
            .set("Cookie", `token=${token}`);

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("DELETE /api/tasks/:id should reject invalid task ID", async () => {
        const response = await request(app)
            .delete("/api/tasks/invalid-id")
            .set("Cookie", `token=${token}`);

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("GET /api/tasks should reject unauthenticated requests", async () => {
        const response = await request(app)
            .get("/api/tasks");

        expect(response.statusCode).toBe(401);
        expect(response.body.success).toBe(false);
    });

});
