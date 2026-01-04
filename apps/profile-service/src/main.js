require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const OpenAI = require("openai");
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

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const app = express();
const prisma = new PrismaClient();
const upload = multer({ dest: "uploads/" }); // For photo uploads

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

// Helper function to generate bio suggestions
async function generateBioSuggestions(userData) {
  try {
    const prompt = `Generate 3 creative and engaging dating profile bio suggestions for someone with these characteristics:
- Age: ${userData.age || "unknown"}
- Gender: ${userData.gender || "unknown"}
- Location: ${userData.location || "unknown"}
- Interests: ${userData.interests?.join(", ") || "not specified"}

Each bio should be 2-3 sentences, fun, authentic, and highlight their personality and interests. Make them suitable for a dating app.`;

    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 300,
      temperature: 0.7,
    });

    const suggestions = response.choices[0].message.content
      .split("\n")
      .filter((line) => line.trim())
      .slice(0, 3);

    return suggestions;
  } catch (error) {
    logger.error("Error generating bio suggestions", {
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
}

// Routes
app.get("/profile/:userId", authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const profile = await prisma.userProfile.findUnique({
      where: { userId: parseInt(userId) },
      include: { user: true },
    });
    if (!profile) return res.status(404).json({ error: "Profile not found" });
    res.json(profile);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/profile/:userId", authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const { bio, gender, location, interests, age } = req.body;

    // Ensure user can only update their own profile
    if (req.user.userId !== parseInt(userId)) return res.sendStatus(403);

    const profile = await prisma.userProfile.upsert({
      where: { userId: parseInt(userId) },
      update: { bio, gender, location, interests, age },
      create: {
        userId: parseInt(userId),
        bio,
        gender,
        location,
        interests,
        age,
      },
    });
    res.json(profile);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post(
  "/profile/:userId/photo",
  authenticateToken,
  upload.single("photo"),
  async (req, res) => {
    try {
      const { userId } = req.params;

      // Ensure user can only update their own profile
      if (req.user.userId !== parseInt(userId)) return res.sendStatus(403);

      if (!req.file) return res.status(400).json({ error: "No file uploaded" });

      // In a real app, upload to cloud storage and get URL
      const photoUrl = `/uploads/${req.file.filename}`;

      const profile = await prisma.userProfile.findUnique({
        where: { userId: parseInt(userId) },
      });

      if (!profile) return res.status(404).json({ error: "Profile not found" });

      const updatedPhotos = [...(profile.photos || []), photoUrl];

      const updatedProfile = await prisma.userProfile.update({
        where: { userId: parseInt(userId) },
        data: { photos: updatedPhotos },
      });

      res.json(updatedProfile);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

// Generate bio suggestions
app.post(
  "/profile/:userId/bio-suggestions",
  authenticateToken,
  async (req, res) => {
    try {
      const { userId } = req.params;

      // Ensure user can only get suggestions for their own profile
      if (req.user.userId !== parseInt(userId)) return res.sendStatus(403);

      const profile = await prisma.userProfile.findUnique({
        where: { userId: parseInt(userId) },
      });

      if (!profile) return res.status(404).json({ error: "Profile not found" });

      const suggestions = await generateBioSuggestions({
        age: profile.age,
        gender: profile.gender,
        location: profile.location,
        interests: profile.interests,
      });

      res.json({ suggestions });
    } catch (error) {
      logger.error("Error generating bio suggestions", {
        error: error.message,
        stack: error.stack,
        userId,
      });
      res.status(500).json({ error: "Failed to generate bio suggestions" });
    }
  }
);

const PORT = process.env.PROFILE_SERVICE_PORT || 3002;

if (require.main === module) {
  app.listen(PORT, () => {
    logger.info(`Profile service running on port ${PORT}`);
  });
}

module.exports = app;
