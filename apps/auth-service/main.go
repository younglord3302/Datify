package main

import (
	"context"
	"os"
	"time"

	"dating-app/auth-service/config"
	"dating-app/auth-service/database"
	"dating-app/auth-service/handlers"
	"dating-app/auth-service/middleware"
	"dating-app/auth-service/models"

	"github.com/getsentry/sentry-go"
	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/prometheus/client_golang/prometheus/promhttp"
	"github.com/sirupsen/logrus"
	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/exporters/jaeger"
	"go.opentelemetry.io/otel/sdk/resource"
	sdktrace "go.opentelemetry.io/otel/sdk/trace"
	semconv "go.opentelemetry.io/otel/semconv/v1.17.0"
)

func initTracer() *sdktrace.TracerProvider {
	exp, err := jaeger.New(jaeger.WithCollectorEndpoint(jaeger.WithEndpoint("http://localhost:14268/api/traces")))
	if err != nil {
		logrus.Fatal(err)
	}
	tp := sdktrace.NewTracerProvider(
		sdktrace.WithBatcher(exp),
		sdktrace.WithResource(resource.NewWithAttributes(
			semconv.SchemaURL,
			semconv.ServiceNameKey.String("auth-service"),
		)),
	)
	otel.SetTracerProvider(tp)
	return tp
}

func main() {
	// Initialize Sentry
	err := sentry.Init(sentry.ClientOptions{
		Dsn:           os.Getenv("SENTRY_DSN"),
		Environment:  os.Getenv("ENV"),
		TracesSampleRate: 1.0,
	})
	if err != nil {
		logrus.Fatalf("Sentry initialization failed: %v", err)
	}
	defer sentry.Flush(2 * time.Second)

	// Initialize logger
	logrus.SetFormatter(&logrus.JSONFormatter{})

	// Initialize tracer
	tp := initTracer()
	defer func() {
		if err := tp.Shutdown(context.Background()); err != nil {
			logrus.Printf("Error shutting down tracer provider: %v", err)
		}
	}()

	cfg := config.LoadConfig()

	// Connect to database
	database.ConnectDatabase(cfg)

	// Create Fiber app
	app := fiber.New()

	// Middleware
	app.Use(logger.New())
	app.Use(cors.New())

	// Routes
	app.Post("/register", handlers.Register)
	app.Post("/login", handlers.Login)
	app.Post("/refresh", handlers.Refresh)
	app.Post("/logout", handlers.Logout)

	// Protected routes example
	app.Get("/me", middleware.AuthRequired, func(c *fiber.Ctx) error {
		user := c.Locals("user").(models.User)
		return c.JSON(fiber.Map{"user": user})
	})

	// Metrics endpoint
	app.Get("/metrics", promhttp.Handler())

	logrus.WithField("port", cfg.Port).Info("Auth service starting")
	logrus.Fatal(app.Listen(":" + cfg.Port))
}