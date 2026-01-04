const request = require("supertest");
const express = require("express");
const { PrismaClient } = require("@prisma/client");
const jwt = require("jsonwebtoken");

// Mock Prisma
jest.mock("@prisma/client", () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    userProfile: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
      update: jest.fn(),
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
  })),
}));

const app = require("../src/main");

describe("Profile Service API", () => {
  let prisma;

  beforeEach(() => {
    prisma = new PrismaClient();
    jest.clearAllMocks();
  });

  describe("GET /profile/:userId", () => {
    it("should return profile when authenticated and profile exists", async () => {
      const mockProfile = { userId: 1, bio: "Test bio", user: { id: 1 } };
      prisma.userProfile.findUnique.mockResolvedValue(mockProfile);
      jwt.verify.mockImplementation((token, secret, callback) =>
        callback(null, { userId: 1 })
      );

      const response = await request(app)
        .get("/profile/1")
        .set("Authorization", "Bearer valid-token");

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockProfile);
    });

    it("should return 404 when profile not found", async () => {
      prisma.userProfile.findUnique.mockResolvedValue(null);
      jwt.verify.mockImplementation((token, secret, callback) =>
        callback(null, { userId: 1 })
      );

      const response = await request(app)
        .get("/profile/1")
        .set("Authorization", "Bearer valid-token");

      expect(response.status).toBe(404);
      expect(response.body.error).toBe("Profile not found");
    });

    it("should return 401 when no token provided", async () => {
      const response = await request(app).get("/profile/1");

      expect(response.status).toBe(401);
    });
  });

  describe("PUT /profile/:userId", () => {
    it("should update profile when authenticated and authorized", async () => {
      const mockProfile = { userId: 1, bio: "Updated bio" };
      prisma.userProfile.upsert.mockResolvedValue(mockProfile);
      jwt.verify.mockImplementation((token, secret, callback) =>
        callback(null, { userId: 1 })
      );

      const response = await request(app)
        .put("/profile/1")
        .set("Authorization", "Bearer valid-token")
        .send({ bio: "Updated bio" });

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockProfile);
    });

    it("should return 403 when trying to update another user profile", async () => {
      jwt.verify.mockImplementation((token, secret, callback) =>
        callback(null, { userId: 2 })
      );

      const response = await request(app)
        .put("/profile/1")
        .set("Authorization", "Bearer valid-token")
        .send({ bio: "Updated bio" });

      expect(response.status).toBe(403);
    });
  });

  // Add more tests for other endpoints...
});
