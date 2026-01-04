const request = require("supertest");
const { PrismaClient } = require("@prisma/client");
const jwt = require("jsonwebtoken");

// Mock Prisma
jest.mock("@prisma/client", () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    match: {
      findUnique: jest.fn(),
    },
    message: {
      findMany: jest.fn(),
      create: jest.fn(),
    },
  })),
}));

// Mock JWT
jest.mock("jsonwebtoken", () => ({
  verify: jest.fn(),
}));

// Mock OpenAI
jest.mock("openai", () => ({
  __esModule: true,
  default: jest.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: jest.fn(),
      },
    },
    moderations: {
      create: jest.fn(),
    },
  })),
}));

const app = require("../src/main");

describe("Messaging Service API", () => {
  let prisma;

  beforeEach(() => {
    prisma = new PrismaClient();
    jest.clearAllMocks();
  });

  describe("GET /messages/:matchId", () => {
    it("should return messages for authorized user", async () => {
      jwt.verify.mockReturnValue({ userId: 1 });
      prisma.match.findUnique.mockResolvedValue({
        id: 1,
        user1Id: 1,
        user2Id: 2,
      });
      prisma.message.findMany.mockResolvedValue([
        { id: 1, matchId: 1, senderId: 1, content: "Hello" },
      ]);

      const response = await request(app)
        .get("/messages/1")
        .set("Authorization", "Bearer valid-token");

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
    });

    it("should return 403 for unauthorized user", async () => {
      jwt.verify.mockReturnValue({ userId: 3 });
      prisma.match.findUnique.mockResolvedValue({
        id: 1,
        user1Id: 1,
        user2Id: 2,
      });

      const response = await request(app)
        .get("/messages/1")
        .set("Authorization", "Bearer valid-token");

      expect(response.status).toBe(403);
    });
  });

  // Add more tests...
});
