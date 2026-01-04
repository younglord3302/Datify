package config

import (
	"log"
	"os"
	"strconv"

	"github.com/joho/godotenv"
)

type Config struct {
	DatabaseURL    string
	JWTSecret      string
	JWTExpiresIn   string
	BcryptRounds   int
	Port           string
}

func LoadConfig() *Config {
	// Load .env file from root
	godotenv.Load("../../.env")

	config := &Config{
		DatabaseURL:  getEnv("DATABASE_URL", "postgresql://postgres:password@localhost:5432/dating_app"),
		JWTSecret:    getEnv("JWT_SECRET", "default_secret"),
		JWTExpiresIn: getEnv("JWT_EXPIRES_IN", "7d"),
		BcryptRounds: getEnvAsInt("BCRYPT_ROUNDS", 12),
		Port:         getEnv("AUTH_SERVICE_PORT", "3001"),
	}

	return config
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func getEnvAsInt(key string, defaultValue int) int {
	if value := os.Getenv(key); value != "" {
		if intValue, err := strconv.Atoi(value); err == nil {
			return intValue
		}
		log.Printf("Invalid value for %s, using default %d", key, defaultValue)
	}
	return defaultValue
}