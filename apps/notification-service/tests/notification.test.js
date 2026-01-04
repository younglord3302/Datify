const request = require("supertest");
const { PrismaClient } = require("@prisma/client");
const jwt = require("jsonwebtoken");

// Mock Prisma
jest.mock("@prisma/client", () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    notification: {
      create: jest.fn(),
    },
  })),
}));

// Mock JWT
jest.mock("jsonwebtoken", () => ({
  verify: jest.fn(),
}));

// Mock nodemailer
jest.mock("nodemailer", () => ({
  createTransporter: jest.fn().mockReturnValue({
    sendMail: jest.fn(),
  }),
}));

// Mock firebase-admin
jest.mock("firebase-admin", () => ({
  messaging: jest.fn().mockReturnValue({
    send: jest.fn(),
  }),
}));

const app = require("../src/index");

describe("Notification Service API", () => {
  let prisma;

  beforeEach(() => {
    prisma = new PrismaClient();
    jest.clearAllMocks();
  });

  describe("POST /send-email", () => {
    it("should send email successfully", async () => {
      jwt.verify.mockImplementation((token, secret, callback) =>
        callback(null, { userId: 1 })
      );
      const transporter = require("nodemailer").createTransporter();
      transporter.sendMail.mockResolvedValue({});
      prisma.notification.create.mockResolvedValue({});

      const response = await request(app)
        .post("/send-email")
        .set("Authorization", "Bearer valid-token")
        .send({ to: "test@example.com", subject: "Test", html: "<p>Test</p>" });

      expect(response.status).toBe(200);
      expect(response.body.message).toBe("Email sent successfully");
    });
  });

  // Add more tests...
});
