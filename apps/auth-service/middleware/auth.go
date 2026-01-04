package middleware

import (
	"strings"

	"dating-app/auth-service/config"
	"dating-app/auth-service/database"
	"dating-app/auth-service/models"
	"dating-app/auth-service/utils"

	"github.com/gofiber/fiber/v2"
)

func AuthRequired(c *fiber.Ctx) error {
	authHeader := c.Get("Authorization")
	if authHeader == "" {
		return c.Status(401).JSON(fiber.Map{"error": "Authorization header required"})
	}

	tokenString := strings.TrimPrefix(authHeader, "Bearer ")
	if tokenString == authHeader {
		return c.Status(401).JSON(fiber.Map{"error": "Invalid token format"})
	}

	cfg := config.LoadConfig()
	claims, err := utils.ValidateToken(tokenString, cfg.JWTSecret)
	if err != nil {
		return c.Status(401).JSON(fiber.Map{"error": "Invalid token"})
	}

	// Optionally, check if user still exists
	var user models.User
	if err := database.DB.First(&user, claims.UserID).Error; err != nil {
		return c.Status(401).JSON(fiber.Map{"error": "User not found"})
	}

	// Set user in context
	c.Locals("user", user)
	c.Locals("user_id", claims.UserID)

	return c.Next()
}