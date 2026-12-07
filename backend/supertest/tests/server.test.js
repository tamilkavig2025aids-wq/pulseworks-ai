process.env.DOTENV_CONFIG_QUIET = "true";
process.env.OPENAI_API_KEY = "test-openai-key";
const request = require("supertest");
const { app } = require("../../app");

describe("PulseWorks Backend API", () => {

    test("GET / should return API running message", async () => {
        const response = await request(app).get("/");

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe(
            "PulseWorks Backend API is running"
        );
    });

    test("GET /invalid-route should return 404", async () => {
        const response = await request(app).get("/invalid-route");

        expect(response.statusCode).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("API route not found");
    });

});
