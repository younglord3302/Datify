package handlers

import (
	"bytes"
	"encoding/json"
	"net/http/httptest"
	"testing"

	"dating-app/auth-service/database"
	"dating-app/auth-service/models"

	"github.com/gofiber/fiber/v2"
	"github.com/stretchr/testify/assert"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
)

func setupTestDB() {
	// Use in-memory SQLite for testing
	db, _ := gorm.Open(sqlite.Open(":memory:"), &gorm.Config{})
	database.DB = db

	// Migrate the schema
	db.AutoMigrate(&models.User{}, &models.RefreshToken{})
}

func setupApp() *fiber.App {
	app := fiber.New()
	app.Post("/register", Register)
	app.Post("/login", Login)
	app.Post("/refresh", Refresh)
	app.Post("/logout", Logout)
	return app
}

func TestRegister(t *testing.T) {
	setupTestDB()
	app := setupApp()

	reqBody := RegisterRequest{
		Email:    "test@example.com",
		Password: "password123",
	}
	body, _ := json.Marshal(reqBody)

	req := httptest.NewRequest("POST", "/register", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")

	resp, err := app.Test(req)
	assert.NoError(t, err)
	assert.Equal(t, 201, resp.StatusCode)

	var response map[string]string
	json.NewDecoder(resp.Body).Decode(&response)
	assert.Equal(t, "User registered successfully", response["message"])
}

func TestRegisterDuplicate(t *testing.T) {
	setupTestDB()
	app := setupApp()

	reqBody := RegisterRequest{
		Email:    "test@example.com",
		Password: "password123",
	}
	body, _ := json.Marshal(reqBody)

	// Register first time
	req := httptest.NewRequest("POST", "/register", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	app.Test(req)

	// Try to register again
	req2 := httptest.NewRequest("POST", "/register", bytes.NewReader(body))
	req2.Header.Set("Content-Type", "application/json")
	resp, err := app.Test(req2)
	assert.NoError(t, err)
	assert.Equal(t, 400, resp.StatusCode)
}

func TestLogin(t *testing.T) {
	setupTestDB()
	app := setupApp()

	// First register a user
	reqBody := RegisterRequest{
		Email:    "test@example.com",
		Password: "password123",
	}
	body, _ := json.Marshal(reqBody)

	req := httptest.NewRequest("POST", "/register", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	app.Test(req)

	// Now login
	loginBody := LoginRequest{
		Email:    "test@example.com",
		Password: "password123",
	}
	body, _ = json.Marshal(loginBody)

	req2 := httptest.NewRequest("POST", "/login", bytes.NewReader(body))
	req2.Header.Set("Content-Type", "application/json")

	resp, err := app.Test(req2)
	assert.NoError(t, err)
	assert.Equal(t, 200, resp.StatusCode)

	var response TokenResponse
	json.NewDecoder(resp.Body).Decode(&response)
	assert.NotEmpty(t, response.AccessToken)
	assert.NotEmpty(t, response.RefreshToken)
}

// Add more tests for refresh and logout...