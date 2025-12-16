package config

import (
	"os"
	"strconv"
)

type Config struct {
	DatabaseURL            string
	SessionSecret          string
	SessionTimeoutMinutes  int
	GinMode                string
	Port                   string
	CORSOrigin             string
	TransferMin            float64
	TransferMax            float64
	DepositMin             float64
	DepositMax             float64
	WithdrawalMin          float64
	WithdrawalMax          float64
	PaginationDefaultLimit int
	PaginationMaxLimit     int
}

func Load() *Config {
	sessionTimeout, _ := strconv.Atoi(getEnv("SESSION_TIMEOUT_MINUTES", "15"))
	paginationDefault, _ := strconv.Atoi(getEnv("PAGINATION_DEFAULT_LIMIT", "20"))
	paginationMax, _ := strconv.Atoi(getEnv("PAGINATION_MAX_LIMIT", "100"))

	return &Config{
		DatabaseURL:            getEnv("DATABASE_URL", "postgres://postgres:postgres@localhost:5432/simplebanking?sslmode=disable"),
		SessionSecret:          getEnv("SESSION_SECRET", "your-secret-key-here"),
		SessionTimeoutMinutes:  sessionTimeout,
		GinMode:                getEnv("GIN_MODE", "debug"),
		Port:                   getEnv("PORT", "8080"),
		CORSOrigin:             getEnv("CORS_ORIGIN", "http://localhost:3000"),
		TransferMin:            1.00,
		TransferMax:            5000.00,
		DepositMin:             10.00,
		DepositMax:             10000.00,
		WithdrawalMin:          20.00,
		WithdrawalMax:          2000.00,
		PaginationDefaultLimit: paginationDefault,
		PaginationMaxLimit:     paginationMax,
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}
