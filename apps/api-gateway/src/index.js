require("dotenv").config();

// Initialize Sentry
const Sentry = require("@sentry/node");
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV || "development",
  tracesSampleRate: 1.0,
});

// Initialize OpenTelemetry
const { NodeSDK } = require("@opentelemetry/sdk-node");
const {
  getNodeAutoInstrumentations,
} = require("@opentelemetry/auto-instrumentations-node");
const { JaegerExporter } = require("@opentelemetry/exporter-jaeger");

const sdk = new NodeSDK({
  serviceName: "api-gateway",
  traceExporter: new JaegerExporter({
    endpoint:
      process.env.JAEGER_ENDPOINT || "http://localhost:14268/api/traces",
  }),
  instrumentations: [getNodeAutoInstrumentations()],
});

sdk.start();

const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const winston = require("winston");
const jwt = require("jsonwebtoken");
const { trace } = require("@opentelemetry/api");
const promClient = require("prom-client");

// Prometheus metrics
const register = new promClient.Registry();
promClient.collectDefaultMetrics({ register });

const httpRequestDuration = new promClient.Histogram({
  name: "http_request_duration_seconds",
  help: "Duration of HTTP requests in seconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.1, 0.5, 1, 2, 5],
});
register.registerMetric(httpRequestDuration);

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

// JWT Authentication Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    logger.warn("Access attempt without token", { path: req.path, ip: req.ip });
    return res.status(401).json({ error: "Access token required" });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      logger.warn("Invalid token", {
        error: err.message,
        path: req.path,
        ip: req.ip,
      });
      return res.status(403).json({ error: "Invalid token" });
    }
    req.user = user;
    next();
  });
};

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Metrics middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = (Date.now() - start) / 1000;
    httpRequestDuration
      .labels(
        req.method,
        req.route?.path || req.path,
        res.statusCode.toString()
      )
      .observe(duration);
  });
  next();
});

// Logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get("User-Agent"),
  });
  next();
});

// Proxy configurations
const proxyOptions = (target) => ({
  target,
  changeOrigin: true,
  logLevel: "debug",
  onProxyReq: (proxyReq, req, res) => {
    // Add tracing headers
    const span = trace.getActiveSpan();
    if (span) {
      const traceId = span.spanContext().traceId;
      const spanId = span.spanContext().spanId;
      proxyReq.setHeader("x-trace-id", traceId);
      proxyReq.setHeader("x-span-id", spanId);
    }
  },
  onError: (err, req, res) => {
    logger.error("Proxy error", { error: err.message, target, path: req.path });
    res.status(500).json({ error: "Service unavailable" });
  },
});

// Routes
// Auth service - no auth required for login/register
app.use(
  "/auth",
  createProxyMiddleware(
    proxyOptions(`http://localhost:${process.env.AUTH_SERVICE_PORT || 3001}`)
  )
);

// Protected routes
app.use(
  "/profile",
  authenticateToken,
  createProxyMiddleware(
    proxyOptions(`http://localhost:${process.env.PROFILE_SERVICE_PORT || 3002}`)
  )
);
app.use(
  "/discovery",
  authenticateToken,
  createProxyMiddleware(
    proxyOptions(
      `http://localhost:${process.env.DISCOVERY_SERVICE_PORT || 3003}`
    )
  )
);
app.use(
  "/messaging",
  authenticateToken,
  createProxyMiddleware(
    proxyOptions(
      `http://localhost:${process.env.MESSAGING_SERVICE_PORT || 3004}`
    )
  )
);
app.use(
  "/billing",
  authenticateToken,
  createProxyMiddleware(
    proxyOptions(`http://localhost:${process.env.BILLING_SERVICE_PORT || 3005}`)
  )
);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// Metrics endpoint
app.get("/metrics", async (req, res) => {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error("Unhandled error", {
    error: err.message,
    stack: err.stack,
    path: req.path,
  });
  res.status(500).json({ error: "Internal server error" });
});

// 404 handler
app.use((req, res) => {
  logger.warn("Route not found", { path: req.path, method: req.method });
  res.status(404).json({ error: "Route not found" });
});

const PORT = process.env.API_GATEWAY_PORT || 3000;

if (require.main === module) {
  app.listen(PORT, () => {
    logger.info(`API Gateway running on port ${PORT}`);
  });
}

module.exports = app;
