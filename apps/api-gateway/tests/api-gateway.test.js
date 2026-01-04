const request = require("supertest");
const jwt = require("jsonwebtoken");

// Mock JWT
jest.mock("jsonwebtoken", () => ({
  verify: jest.fn(),
}));

// Mock http-proxy-middleware
jest.mock("http-proxy-middleware", () => ({
  createProxyMiddleware: jest.fn(() => (req, res, next) => next()),
}));

const app = require("../src/index");

describe("API Gateway", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /health", () => {
    it("should return health status", async () => {
      const response = await request(app).get("/health");

      expect(response.status).toBe(200);
      expect(response.body.status).toBe("OK");
    });
  });

  describe("Protected routes", () => {
    it("should require authentication for protected routes", async () => {
      const response = await request(app).get("/profile/test");

      expect(response.status).toBe(401);
    });

    it("should allow access with valid token", async () => {
      jwt.verify.mockImplementation((token, secret, callback) =>
        callback(null, { userId: 1 })
      );

      const response = await request(app)
        .get("/profile/test")
        .set("Authorization", "Bearer valid-token");

      // Since proxy is mocked, it should pass through
      expect(response.status).toBe(404); // No route matches in test
    });
  });

  // Add more tests...
});
