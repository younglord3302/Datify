const request = require("supertest");
const express = require("express");
const { PrismaClient } = require("@prisma/client");
const jwt = require("jsonwebtoken");

// Mock Prisma
jest.mock("@prisma/client", () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
    },
    swipe: {
      upsert: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    match: {
      create: jest.fn(),
      findMany: jest.fn(),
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
    embeddings: {
      create: jest.fn(),
    },
  })),
}));

const app = require("../src/main");

describe("Discovery Service API", () => {
  let prisma;

  beforeEach(() => {
    prisma = new PrismaClient();
    jest.clearAllMocks();
  });

  describe("POST /swipe", () => {
    it("should record a like swipe", async () => {
      jwt.verify.mockReturnValue({ id: 1 });
      prisma.swipe.upsert.mockResolvedValue({
        userId: 1,
        targetUserId: 2,
        action: "like",
      });
      prisma.swipe.findUnique.mockResolvedValue(null); // No mutual like

      const response = await request(app)
        .post("/swipe")
        .set("Authorization", "Bearer valid-token")
        .send({ targetUserId: 2, action: "like" });

      expect(response.status).toBe(200);
      expect(response.body.message).toBe("Swipe recorded");
    });

    it("should create a match on mutual like", async () => {
      jwt.verify.mockReturnValue({ id: 1 });
      prisma.swipe.upsert.mockResolvedValue({
        userId: 1,
        targetUserId: 2,
        action: "like",
      });
      prisma.swipe.findUnique.mockResolvedValue({
        userId: 2,
        targetUserId: 1,
        action: "like",
      });
      prisma.match.create.mockResolvedValue({ userId1: 1, userId2: 2 });

      const response = await request(app)
        .post("/swipe")
        .set("Authorization", "Bearer valid-token")
        .send({ targetUserId: 2, action: "like" });

      expect(response.status).toBe(200);
      expect(prisma.match.create).toHaveBeenCalled();
    });
  });

  describe("GET /matches/:userId", () => {
    it("should return user matches", async () => {
      jwt.verify.mockReturnValue({ id: 1 });
      const mockMatches = [
        { userId1: 1, userId2: 2, user1: { id: 1 }, user2: { id: 2 } },
      ];
      prisma.match.findMany.mockResolvedValue(mockMatches);

      const response = await request(app)
        .get("/matches/1")
        .set("Authorization", "Bearer valid-token");

      expect(response.status).toBe(200);
      expect(response.body).toEqual([{ id: 2 }]);
    });
  });

  // Add more tests...
});
