const request = require("supertest");
const { PrismaClient } = require("@prisma/client");
const jwt = require("jsonwebtoken");

// Mock Prisma
jest.mock("@prisma/client", () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    subscriptionPlan: {
      findUnique: jest.fn(),
    },
    transaction: {
      create: jest.fn(),
      update: jest.fn(),
      findUnique: jest.fn(),
    },
    userSubscription: {
      findMany: jest.fn(),
      create: jest.fn(),
      upsert: jest.fn(),
    },
  })),
}));

// Mock JWT
jest.mock("jsonwebtoken", () => ({
  verify: jest.fn(),
}));

// Mock Stripe
jest.mock("stripe", () => {
  return jest.fn().mockImplementation(() => ({
    paymentIntents: {
      create: jest.fn(),
    },
    webhooks: {
      constructEvent: jest.fn(),
    },
  }));
});

const app = require("../src/main");

describe("Billing Service API", () => {
  let prisma;

  beforeEach(() => {
    prisma = new PrismaClient();
    jest.clearAllMocks();
  });

  describe("POST /create-payment-intent", () => {
    it("should create payment intent for valid plan", async () => {
      jwt.verify.mockImplementation((token, secret, callback) =>
        callback(null, { userId: 1 })
      );
      prisma.subscriptionPlan.findUnique.mockResolvedValue({
        id: 1,
        price: 10,
        currency: "usd",
      });
      prisma.transaction.create.mockResolvedValue({ id: 1 });
      prisma.transaction.update.mockResolvedValue({});

      const stripe = require("stripe")();
      stripe.paymentIntents.create.mockResolvedValue({
        id: "pi_123",
        client_secret: "secret",
      });

      const response = await request(app)
        .post("/create-payment-intent")
        .set("Authorization", "Bearer valid-token")
        .send({ planId: 1 });

      expect(response.status).toBe(200);
      expect(response.body.clientSecret).toBe("secret");
    });
  });

  // Add more tests...
});
