process.env.DOTENV_CONFIG_QUIET = "true";
process.env.OPENAI_API_KEY = "test-openai-key";
process.env.JWT_SECRET = "pulseworks-test-secret";
jest.mock("../../models/User", () => ({
    findOne: jest.fn(),
    create: jest.fn(),
    findById: jest.fn()
}));

jest.mock("bcryptjs", () => ({
    compare: jest.fn()
}));

const request = require("supertest");
const User = require("../../models/User");
const bcrypt = require("bcryptjs");
const { app } = require("../../app");

const testUser = {
    _id: "507f1f77bcf86cd799439011",
    name: "Test User",
    email: "test@example.com",
    password: "hashedpassword123",
    role: "member"
};

describe("Authentication API Tests", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("POST /api/auth/register should register a new user", async () => {
        User.findOne.mockResolvedValue(null);
        User.create.mockResolvedValue(testUser);

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email: "TEST@example.com",
                password: "password123"
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.email).toBe("test@example.com");
        expect(response.headers["set-cookie"]).toBeDefined();
        expect(User.create).toHaveBeenCalledWith(
            expect.objectContaining({
                email: "test@example.com",
                role: "member"
            })
        );
    });

    test("POST /api/auth/register should reject missing fields", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("POST /api/auth/register should reject duplicate email", async () => {
        User.findOne.mockResolvedValue(testUser);

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email: "test@example.com",
                password: "password123"
            });

        expect(response.statusCode).toBe(409);
        expect(response.body.success).toBe(false);
    });

    test("POST /api/auth/login should login successfully", async () => {
        User.findOne.mockReturnValue({
            select: jest.fn().mockResolvedValue(testUser)
        });

        bcrypt.compare.mockResolvedValue(true);

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "TEST@example.com",
                password: "password123"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe("Login successful");
        expect(response.headers["set-cookie"]).toBeDefined();
    });

    test("POST /api/auth/login should reject incorrect password", async () => {
        User.findOne.mockReturnValue({
            select: jest.fn().mockResolvedValue(testUser)
        });

        bcrypt.compare.mockResolvedValue(false);

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "test@example.com",
                password: "wrongpassword"
            });

        expect(response.statusCode).toBe(401);
        expect(response.body.success).toBe(false);
    });

    test("POST /api/auth/logout should logout successfully", async () => {
        const response = await request(app)
            .post("/api/auth/logout");

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe("Logout successful");
        expect(response.headers["set-cookie"]).toBeDefined();
    });

    test("GET /api/auth/me should reject requests without login", async () => {
        const response = await request(app)
            .get("/api/auth/me");

        expect(response.statusCode).toBe(401);
        expect(response.body.success).toBe(false);
    });

    test("GET /api/auth/me should return logged-in user", async () => {
        const jwt = require("jsonwebtoken");

        const token = jwt.sign(
            { id: testUser._id },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        User.findById.mockReturnValue({
            select: jest.fn().mockResolvedValue(testUser)
        });

        const response = await request(app)
            .get("/api/auth/me")
            .set("Cookie", `token=${token}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.email).toBe("test@example.com");
    });

});
