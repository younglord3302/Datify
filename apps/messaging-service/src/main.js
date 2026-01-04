require("dotenv").config();

// Initialize OpenTelemetry
const { NodeSDK } = require("@opentelemetry/sdk-node");
const {
  getNodeAutoInstrumentations,
} = require("@opentelemetry/auto-instrumentations-node");
const { JaegerExporter } = require("@opentelemetry/exporter-jaeger");

const sdk = new NodeSDK({
  serviceName: "messaging-service",
  traceExporter: new JaegerExporter({
    endpoint:
      process.env.JAEGER_ENDPOINT || "http://localhost:14268/api/traces",
  }),
  instrumentations: [getNodeAutoInstrumentations()],
});

sdk.start();

const express = require("express");
const { Server } = require("socket.io");
const { PrismaClient } = require("@prisma/client");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const { createServer } = require("http");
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

let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

const app = express();
app.use(cors());
app.use(express.json());

const prisma = new PrismaClient();

const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Authentication middleware for HTTP requests
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token provided" }); // Fixed line 65

  // DEV BACKDOOR
  if (token === "DEV_TOKEN_USER_1") {
    req.userId = 1;
    return next();
  }
  if (token === "DEV_TOKEN_USER_2") {
    req.userId = 2;
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};

// MOCK DATA STORE (In-Memory)
const MOCK_MATCHES = [
  { id: 1, user1Id: 1, user2Id: 2 }, // Match with Alice
  { id: 2, user1Id: 1, user2Id: 3 }, // Match with Jessica
];
const MOCK_MESSAGES = [];

// DEV ROUTE: SEED DATA
app.post("/dev/seed", async (req, res) => {
  // Reset or ensure defaults
  if (!MOCK_MATCHES.find(m => m.id === 1)) MOCK_MATCHES.push({ id: 1, user1Id: 1, user2Id: 2 });
  if (!MOCK_MATCHES.find(m => m.id === 2)) MOCK_MATCHES.push({ id: 2, user1Id: 1, user2Id: 3 });
  
  res.json({ success: true, matches: MOCK_MATCHES });
});


// Helper function to generate chat opener suggestions
async function generateChatOpeners(targetUserProfile) {
  if (!openai) {
    return [
      "Hi there!",
      "How are you?", 
      "I like your profile!"
    ];
  }

  try {
    const prompt = `Generate 3 creative and engaging conversation starters for a dating app chat with someone who has this profile:
- Age: ${targetUserProfile.age || "unknown"}
- Bio: ${targetUserProfile.bio || "not provided"}
- Interests: ${targetUserProfile.interests?.join(", ") || "not specified"}

Each opener should be 1-2 sentences, friendly, and reference something from their profile to show genuine interest. Make them natural and not cheesy.`;

    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 200,
      temperature: 0.8,
    });

    const suggestions = response.choices[0].message.content
      .split("\n")
      .filter((line) => line.trim().length > 0)
      .map((line) => line.replace(/^\d+\.\s*/, "").replace(/^"|"$/g, ""));

    return suggestions;
  } catch (error) {
    logger.error("Error generating chat openers", error);
    return [
      "Hi there!",
      "How are you?", 
      "I like your profile!"
    ];
  }
}

// Helper function to moderate message content
async function moderateMessage(content) {
  if (!openai) {
    // Basic moderation without AI
    const toxicWords = ["hate", "stupid", "idiot", "ugly", "fat", "dumb"];
    return !toxicWords.some((word) => content.toLowerCase().includes(word));
  }

  try {
    const response = await openai.moderations.create({
      input: content,
    });

    return !response.results[0].flagged;
  } catch (error) {
    logger.error("Error moderating message", {
      error: error.message,
      stack: error.stack,
    });
    // Fallback to basic check
    const toxicWords = ["hate", "stupid", "idiot", "ugly", "fat", "dumb"];
    return !toxicWords.some((word) => content.toLowerCase().includes(word));
  }
}

// MOCK USERS STORE
const MOCK_USERS = [
  { id: 1, email: "demo@example.com", password: "password", name: "Demo User" },
  { id: 2, email: "alice@example.com", password: "password", name: "Alice" },
  { id: 3, email: "jessica@example.com", password: "password", name: "Jessica" }
];

// AUTH ROUTES
app.post("/auth/register", async (req, res) => {
  const { email, password, name } = req.body;
  
  if (!email || !password || !name) {
    return res.status(400).json({ error: "Missing fields" });
  }

  const existingUser = MOCK_USERS.find(u => u.email === email);
  if (existingUser) {
    return res.status(400).json({ error: "User already exists" });
  }

  const newUser = {
    id: MOCK_USERS.length + 1,
    email,
    password, // In real app: hash this!
    name
  };
  MOCK_USERS.push(newUser);

  const token = jwt.sign({ userId: newUser.id }, process.env.JWT_SECRET || "dev-secret", { expiresIn: "7d" });
  res.json({ token, user: { id: newUser.id.toString(), email: newUser.email, name: newUser.name } });
});

app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;

  const user = MOCK_USERS.find(u => u.email === email && u.password === password);
  
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || "dev-secret", { expiresIn: "7d" });
  res.json({ token, user: { id: user.id.toString(), email: user.email, name: user.name } });
});

// Routes
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// GET /messages/:matchId - Get chat history
app.get("/messages/:matchId", authMiddleware, async (req, res) => {
  const { matchId } = req.params;
  const userId = req.userId;

  try {
    // Check if user is part of the match
    // const match = await prisma.match.findUnique({ where: { id: parseInt(matchId) } });
    const match = MOCK_MATCHES.find(m => m.id === parseInt(matchId));

    if (!match || (match.user1Id !== userId && match.user2Id !== userId)) {
      return res.status(403).json({ error: "Not authorized for this match" });
    }

    // const messages = await prisma.message.findMany({ where: { matchId: parseInt(matchId) }, orderBy: { timestamp: "asc" } });
    const messages = MOCK_MESSAGES.filter(m => m.matchId === parseInt(matchId)).sort((a,b) => new Date(a.timestamp) - new Date(b.timestamp));

    res.json(messages);
  } catch (error) {
    logger.error("Error fetching messages", { error: error.message, stack: error.stack, matchId, userId });
    res.status(500).json({ error: "Internal server error" });
  }
});

// Generate chat opener suggestions
app.get("/chat-openers/:matchId", authMiddleware, async (req, res) => {
  const { matchId } = req.params;
  const userId = req.userId;

  try {
    // Check if user is part of the match
    // const match = await prisma.match.findUnique({ where: { id: parseInt(matchId) } });
    const match = MOCK_MATCHES.find(m => m.id === parseInt(matchId));

    if (!match || (match.user1Id !== userId && match.user2Id !== userId)) {
      return res.status(403).json({ error: "Not authorized for this match" });
    }

    // Get the other user's profile (this would need to be fetched from profile service)
    // For now, return generic suggestions
    const suggestions = await generateChatOpeners({});

    res.json({ suggestions });
  } catch (error) {
    logger.error("Error generating chat openers", { error: error.message });
    res.status(500).json({ error: "Failed to generate chat openers" });
  }
});

// Socket.io authentication
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error("Authentication error"));

  // DEV BACKDOOR
  if (token === "DEV_TOKEN_USER_1") {
    socket.userId = 1;
    return next();
  }
  if (token === "DEV_TOKEN_USER_2") {
    socket.userId = 2;
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.userId;
    next();
  } catch (err) {
    next(new Error("Authentication error"));
  }
});

io.on("connection", (socket) => {
  logger.info("User connected", { userId: socket.userId });

  // Join match room
  socket.on("joinMatch", (matchId) => {
    socket.join(`match_${matchId}`);
  });

  // Send message
  socket.on("sendMessage", async (data) => {
    const { matchId, content } = data;
    const userId = socket.userId;

    try {
      // Moderate message content
      // const isSafe = await moderateMessage(content);
      // if (!isSafe) {
      //   socket.emit("error", {
      //     message: "Message contains inappropriate content",
      //   });
      //   return;
      // }

      // Validate match and user
      // const match = await prisma.match.findUnique({ where: { id: parseInt(matchId) } });
      const match = MOCK_MATCHES.find(m => m.id === parseInt(matchId));

      if (!match || (match.user1Id !== userId && match.user2Id !== userId)) {
        socket.emit("error", { message: "Not authorized for this match" });
        return;
      }

      const receiverId =
        match.user1Id === userId ? match.user2Id : match.user1Id;

      /*
      const message = await prisma.message.create({
        data: {
          matchId: parseInt(matchId),
          senderId: userId,
          receiverId,
          content,
        },
      });
      */
      const message = {
          id: MOCK_MESSAGES.length + 1,
          matchId: parseInt(matchId),
          senderId: userId,
          receiverId,
          content,
          timestamp: new Date().toISOString()
      };
      MOCK_MESSAGES.push(message);

      // Emit to the match room
      io.to(`match_${matchId}`).emit("receiveMessage", message);
    } catch (error) {
      logger.error("Error sending message", { error: error.message });
      socket.emit("error", { message: "Failed to send message" });
    }
  });

  socket.on("disconnect", () => {
    logger.info("User disconnected", { userId: socket.userId });
  });
});

const PORT = process.env.PORT || 3004;

if (require.main === module) {
  server.listen(PORT, () => {
    logger.info(`Messaging service running on port ${PORT}`);
  });
}

module.exports = app;
