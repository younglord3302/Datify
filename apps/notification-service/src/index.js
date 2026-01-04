require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const admin = require("firebase-admin");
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

// Firebase Admin SDK initialization
// const serviceAccount = require("./firebase-service-account.json"); // You'll need to add this file
// For now, comment out until service account is added
// admin.initializeApp({
//   credential: admin.credential.cert(serviceAccount),
// });

// Nodemailer transporter
const transporter = nodemailer.createTransporter({
  service: "gmail", // or your email service
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Email templates
const emailTemplates = {
  welcome: (name) => `
    <h1>Welcome to Dating App, ${name}!</h1>
    <p>Thank you for joining our platform. We're excited to help you find your perfect match.</p>
    <p>Start exploring profiles and connecting with others today!</p>
  `,
  match: (name, matchName) => `
    <h1>You have a new match, ${name}!</h1>
    <p>Congratulations! You and ${matchName} have matched. Send them a message to start the conversation.</p>
  `,
};

// Function to send email
const sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      html,
    });
    return { success: true };
  } catch (error) {
    logger.error("Email send error", {
      error: error.message,
      stack: error.stack,
      to,
    });
    return { success: false, error: error.message };
  }
};

// Function to send push notification
const sendPushNotification = async (token, title, body) => {
  try {
    const message = {
      notification: {
        title,
        body,
      },
      token,
    };
    const response = await admin.messaging().send(message);
    return { success: true, messageId: response };
  } catch (error) {
    logger.error("Push notification error", {
      error: error.message,
      stack: error.stack,
      token,
    });
    return { success: false, error: error.message };
  }
};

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
// POST /send-email
app.post("/send-email", authenticateToken, async (req, res) => {
  try {
    const { to, subject, template, templateData } = req.body;

    let html;
    if (template && emailTemplates[template]) {
      html = emailTemplates[template](...templateData);
    } else {
      html = req.body.html;
    }

    const result = await sendEmail(to, subject, html);

    // Save to database
    await prisma.notification.create({
      data: {
        userId: req.user.userId,
        type: "email",
        title: subject,
        message: html,
        recipient: to,
        status: result.success ? "sent" : "failed",
      },
    });

    if (result.success) {
      res.json({ message: "Email sent successfully" });
    } else {
      res
        .status(500)
        .json({ error: "Failed to send email", details: result.error });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /send-push-notification
app.post("/send-push-notification", authenticateToken, async (req, res) => {
  try {
    const { token, title, body } = req.body;

    const result = await sendPushNotification(token, title, body);

    // Save to database
    await prisma.notification.create({
      data: {
        userId: req.user.userId,
        type: "push",
        title,
        message: body,
        recipient: token,
        status: result.success ? "sent" : "failed",
      },
    });

    if (result.success) {
      res.json({
        message: "Push notification sent successfully",
        messageId: result.messageId,
      });
    } else {
      res.status(500).json({
        error: "Failed to send push notification",
        details: result.error,
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.NOTIFICATION_SERVICE_PORT || 3006;

if (require.main === module) {
  app.listen(PORT, () => {
    logger.info(`Notification service running on port ${PORT}`);
  });
}

module.exports = app;
