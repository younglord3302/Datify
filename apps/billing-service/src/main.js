require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");
const jwt = require("jsonwebtoken");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const winston = require("winston");

// Logger setup
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [new winston.transports.Console()],
});

const app = express();
const prisma = new PrismaClient();

// Middleware for JSON parsing
app.use(cors());
app.use(express.json());

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.sendStatus(401);

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Routes

// POST /create-payment-intent
app.post("/create-payment-intent", authenticateToken, async (req, res) => {
  try {
    const { planId } = req.body;
    const userId = req.user.userId;

    // Get plan details
    const plan = await prisma.subscriptionPlan.findUnique({
      where: { id: parseInt(planId) },
    });
    if (!plan) return res.status(404).json({ error: "Plan not found" });

    // Create transaction record
    const transaction = await prisma.transaction.create({
      data: {
        userId,
        planId: plan.id,
        amount: plan.price,
        currency: plan.currency,
      },
    });

    // Create Stripe payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(plan.price * 100), // Stripe expects cents
      currency: plan.currency,
      metadata: {
        transactionId: transaction.id,
        userId,
        planId,
      },
    });

    // Update transaction with payment intent id
    await prisma.transaction.update({
      where: { id: transaction.id },
      data: { stripePaymentIntentId: paymentIntent.id },
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /webhooks
app.post(
  "/webhooks",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const sig = req.headers["stripe-signature"];
    let event;

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    if (event.type === "payment_intent.succeeded") {
      const paymentIntent = event.data.object;
      const transactionId = paymentIntent.metadata.transactionId;

      // Update transaction status
      await prisma.transaction.update({
        where: { id: parseInt(transactionId) },
        data: { status: "succeeded" },
      });

      // Create or update subscription
      const transaction = await prisma.transaction.findUnique({
        where: { id: parseInt(transactionId) },
        include: { plan: true },
      });

      const endDate = new Date();
      if (transaction.plan.interval === "month") {
        endDate.setMonth(endDate.getMonth() + 1);
      } else if (transaction.plan.interval === "year") {
        endDate.setFullYear(endDate.getFullYear() + 1);
      }

      await prisma.userSubscription.upsert({
        where: {
          userId_planId: {
            userId: transaction.userId,
            planId: transaction.planId,
          },
        },
        update: {
          status: "active",
          endDate,
          updatedAt: new Date(),
        },
        create: {
          userId: transaction.userId,
          planId: transaction.planId,
          status: "active",
          endDate,
        },
      });
    }

    res.json({ received: true });
  }
);

// GET /subscriptions/:userId
app.get("/subscriptions/:userId", authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    // Ensure user can only access their own subscriptions
    if (req.user.userId !== parseInt(userId)) return res.sendStatus(403);

    const subscriptions = await prisma.userSubscription.findMany({
      where: { userId: parseInt(userId) },
      include: { plan: true },
    });
    res.json(subscriptions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /subscribe/:planId
app.post("/subscribe/:planId", authenticateToken, async (req, res) => {
  try {
    const { planId } = req.params;
    const userId = req.user.userId;

    const plan = await prisma.subscriptionPlan.findUnique({
      where: { id: parseInt(planId) },
    });
    if (!plan) return res.status(404).json({ error: "Plan not found" });

    // Create subscription (assuming free or handled elsewhere, but for now, just create)
    // This might be for free plans or initial setup
    const subscription = await prisma.userSubscription.create({
      data: {
        userId,
        planId: plan.id,
        status: "active",
      },
    });
    res.json(subscription);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.BILLING_SERVICE_PORT || 3005;

if (require.main === module) {
  app.listen(PORT, () => {
    logger.info(`Billing service running on port ${PORT}`);
  });
}

module.exports = app;
