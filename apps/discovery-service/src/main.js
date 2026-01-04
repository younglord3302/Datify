const express = require("express");
const { PrismaClient } = require("@prisma/client");
const jwt = require("jsonwebtoken");
const OpenAI = require("openai");
const winston = require("winston");
require("dotenv").config();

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

app.use(express.json());

// Helper function to generate embeddings
async function generateEmbedding(text) {
  try {
    const response = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: text,
    });
    return response.data[0].embedding;
  } catch (error) {
    logger.error("Error generating embedding", {
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
}

// Helper function to calculate cosine similarity
function cosineSimilarity(vecA, vecB) {
  const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
  const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
  return dotProduct / (magnitudeA * magnitudeB);
}

// Helper function to update user embedding
async function updateUserEmbedding(userId) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) return;

    const profileText = `${user.name || ""} ${user.age || ""} ${
      user.gender || ""
    } ${user.location || ""} ${user.bio || ""} ${
      user.interests?.join(" ") || ""
    }`.trim();

    if (profileText) {
      const embedding = await generateEmbedding(profileText);
      await prisma.user.update({
        where: { id: userId },
        data: { embedding },
      });
    }
  } catch (error) {
    logger.error("Error updating user embedding", {
      error: error.message,
      stack: error.stack,
      userId,
    });
  }
}

// Authentication middleware
const authenticate = (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");
  if (!token) {
    return res.status(401).json({ error: "Access denied. No token provided." });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(400).json({ error: "Invalid token." });
  }
};

// Update user profile and regenerate embedding
app.put("/profile/:userId", authenticate, async (req, res) => {
  const { userId } = req.params;
  if (req.user.id !== userId) {
    return res.status(403).json({ error: "Forbidden" });
  }

  try {
    const { name, age, gender, location, bio, interests } = req.body;

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { name, age, gender, location, bio, interests },
    });

    // Update embedding asynchronously
    updateUserEmbedding(userId).catch((error) =>
      logger.error("Async embedding update failed", {
        error: error.message,
        stack: error.stack,
        userId,
      })
    );

    res.json(updatedUser);
  } catch (err) {
    logger.error("Error updating profile", {
      error: err.message,
      stack: err.stack,
      userId,
    });
    res.status(500).json({ error: "Server error" });
  }
});

// Routes
app.post("/swipe", authenticate, async (req, res) => {
  const { targetUserId, action } = req.body;
  const userId = req.user.id;

  if (!targetUserId || !action || !["like", "dislike"].includes(action)) {
    return res.status(400).json({ error: "Invalid request" });
  }

  try {
    // Upsert swipe
    const swipe = await prisma.swipe.upsert({
      where: {
        userId_targetUserId: {
          userId,
          targetUserId,
        },
      },
      update: { action },
      create: { userId, targetUserId, action },
    });

    // If like, check for mutual like
    if (action === "like") {
      const mutualSwipe = await prisma.swipe.findUnique({
        where: {
          userId_targetUserId: {
            userId: targetUserId,
            targetUserId: userId,
          },
        },
      });

      if (mutualSwipe && mutualSwipe.action === "like") {
        // Create match
        await prisma.match.create({
          data: {
            userId1: userId < targetUserId ? userId : targetUserId,
            userId2: userId < targetUserId ? targetUserId : userId,
          },
        });
      }
    }

    res.json({ message: "Swipe recorded" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/matches/:userId", authenticate, async (req, res) => {
  const { userId } = req.params;
  if (req.user.id !== userId) {
    return res.status(403).json({ error: "Forbidden" });
  }

  try {
    const matches = await prisma.match.findMany({
      where: {
        OR: [{ userId1: userId }, { userId2: userId }],
      },
      include: {
        user1: true,
        user2: true,
      },
    });

    const matchedUsers = matches.map((match) =>
      match.userId1 === userId ? match.user2 : match.user1
    );

    res.json(matchedUsers);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/potential-matches/:userId", authenticate, async (req, res) => {
  const { userId } = req.params;
  if (req.user.id !== userId) {
    return res.status(403).json({ error: "Forbidden" });
  }

  try {
    // Get user's preferences and embedding
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { preferences: true },
    });

    if (!user || !user.preferences) {
      return res.status(400).json({ error: "User preferences not set" });
    }

    const prefs = user.preferences;

    // Get swiped user IDs
    const swiped = await prisma.swipe.findMany({
      where: { userId },
      select: { targetUserId: true },
    });
    const swipedIds = swiped.map((s) => s.targetUserId);

    // Get potential matches based on preferences
    let potentials = await prisma.user.findMany({
      where: {
        id: { not: userId, notIn: swipedIds },
        gender: prefs.gender,
        location: prefs.location,
        age: {
          gte: prefs.minAge || 18,
          lte: prefs.maxAge || 99,
        },
        embedding: { not: null }, // Only users with embeddings
      },
    });

    // Calculate compatibility scores using embeddings
    if (user.embedding && potentials.length > 0) {
      potentials = potentials
        .map((potential) => ({
          ...potential,
          compatibilityScore: cosineSimilarity(
            user.embedding,
            potential.embedding
          ),
        }))
        .sort((a, b) => b.compatibilityScore - a.compatibilityScore);
    }

    // Return top matches
    const topMatches = potentials.slice(0, 10);

    res.json(topMatches);
  } catch (err) {
    logger.error("Error getting potential matches", {
      error: err.message,
      stack: err.stack,
      userId,
    });
    res.status(500).json({ error: "Server error" });
  }
});

const PORT = process.env.PORT || 3003;

if (require.main === module) {
  app.listen(PORT, () => {
    logger.info(`Discovery service running on port ${PORT}`);
  });
}

module.exports = app;
