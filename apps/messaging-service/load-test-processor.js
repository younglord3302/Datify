const jwt = require("jsonwebtoken");

// Mock JWT secret - should match the one in the service
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

module.exports = {
  setAuthToken(requestParams, context, ee, next) {
    // Generate a random userId for simulation
    const userId = Math.floor(Math.random() * 1000) + 1;

    // Create JWT token
    const token = jwt.sign({ userId }, JWT_SECRET, { expiresIn: "1h" });

    // Set variables for the scenario
    context.vars.authToken = token;
    context.vars.userId = userId;
    context.vars.matchId = 1; // Use a fixed matchId for simplicity

    return next();
  },
};
