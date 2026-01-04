package handlers

import (
	"strings"
	"time"

	"dating-app/auth-service/config"
	"dating-app/auth-service/database"
	"dating-app/auth-service/models"
	"dating-app/auth-service/utils"

	"github.com/gofiber/fiber/v2"
	"golang.org/x/crypto/bcrypt"
)

type RegisterRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type TokenResponse struct {
	AccessToken  string `json:"access_token"`
	RefreshToken string `json:"refresh_token"`
}

type RefreshRequest struct {
	RefreshToken string `json:"refresh_token"`
}

func Register(c *fiber.Ctx) error {
	var req RegisterRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request"})
	}

	req.Email = strings.TrimSpace(strings.ToLower(req.Email))
	if req.Email == "" || req.Password == "" {
		return c.Status(400).JSON(fiber.Map{"error": "Email and password are required"})
	}

	// Check if user exists
	var existingUser models.User
	if err := database.DB.Where("email = ?", req.Email).First(&existingUser).Error; err == nil {
		return c.Status(400).JSON(fiber.Map{"error": "User already exists"})
	}

	// Hash password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), config.LoadConfig().BcryptRounds)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to hash password"})
	}

	// Create user
	user := models.User{
		Email:        req.Email,
		PasswordHash: string(hashedPassword),
	}

	if err := database.DB.Create(&user).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to create user"})
	}

	return c.Status(201).JSON(fiber.Map{"message": "User registered successfully"})
}

func Login(c *fiber.Ctx) error {
	var req LoginRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request"})
	}

	req.Email = strings.TrimSpace(strings.ToLower(req.Email))

	var user models.User
	if err := database.DB.Where("email = ?", req.Email).First(&user).Error; err != nil {
		return c.Status(401).JSON(fiber.Map{"error": "Invalid credentials"})
	}

	// Check password
	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.Password)); err != nil {
		return c.Status(401).JSON(fiber.Map{"error": "Invalid credentials"})
	}

	cfg := config.LoadConfig()

	// Generate tokens
	accessToken, err := utils.GenerateAccessToken(&user, cfg.JWTSecret, cfg.JWTExpiresIn)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to generate access token"})
	}

	refreshToken, err := utils.GenerateRefreshToken(&user, cfg.JWTSecret)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to generate refresh token"})
	}

	// Store refresh token
	refreshTokenModel := models.RefreshToken{
		UserID:    user.ID,
		Token:     refreshToken,
		ExpiresAt: time.Now().Add(7 * 24 * time.Hour),
	}
	if err := database.DB.Create(&refreshTokenModel).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to store refresh token"})
	}

	return c.JSON(TokenResponse{
		AccessToken:  accessToken,
		RefreshToken: refreshToken,
	})
}

func Refresh(c *fiber.Ctx) error {
	var req RefreshRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request"})
	}

	cfg := config.LoadConfig()

	// Validate refresh token
	claims, err := utils.ValidateToken(req.RefreshToken, cfg.JWTSecret)
	if err != nil {
		return c.Status(401).JSON(fiber.Map{"error": "Invalid refresh token"})
	}

	// Check if refresh token exists in DB
	var storedToken models.RefreshToken
	if err := database.DB.Where("token = ? AND user_id = ?", req.RefreshToken, claims.UserID).First(&storedToken).Error; err != nil {
		return c.Status(401).JSON(fiber.Map{"error": "Refresh token not found"})
	}

	// Check if expired
	if time.Now().After(storedToken.ExpiresAt) {
		database.DB.Delete(&storedToken)
		return c.Status(401).JSON(fiber.Map{"error": "Refresh token expired"})
	}

	// Get user
	var user models.User
	if err := database.DB.First(&user, claims.UserID).Error; err != nil {
		return c.Status(401).JSON(fiber.Map{"error": "User not found"})
	}

	// Generate new tokens
	accessToken, err := utils.GenerateAccessToken(&user, cfg.JWTSecret, cfg.JWTExpiresIn)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to generate access token"})
	}

	newRefreshToken, err := utils.GenerateRefreshToken(&user, cfg.JWTSecret)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to generate refresh token"})
	}

	// Update stored refresh token
	storedToken.Token = newRefreshToken
	storedToken.ExpiresAt = time.Now().Add(7 * 24 * time.Hour)
	if err := database.DB.Save(&storedToken).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to update refresh token"})
	}

	return c.JSON(TokenResponse{
		AccessToken:  accessToken,
		RefreshToken: newRefreshToken,
	})
}

func Logout(c *fiber.Ctx) error {
	// Get refresh token from body or header? Assuming body for simplicity
	var req RefreshRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request"})
	}

	// Delete refresh token from DB
	if err := database.DB.Where("token = ?", req.RefreshToken).Delete(&models.RefreshToken{}).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to logout"})
	}

	return c.JSON(fiber.Map{"message": "Logged out successfully"})
}