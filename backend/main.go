package main

import (
	"log"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"

	"simplebanking/internal/config"
	"simplebanking/internal/handlers"
	"simplebanking/internal/middleware"
)

func main() {
	godotenv.Load()

	cfg := config.Load()
	db := config.InitDB(cfg.DatabaseURL)

	gin.SetMode(cfg.GinMode)
	r := gin.New()

	r.Use(middleware.Recovery())
	r.Use(middleware.CORS(cfg.CORSOrigin))
	r.Use(gin.Logger())

	r.Static("/swagger", "./swagger-ui")
	r.StaticFile("/openapi.yaml", "./openapi.yaml")

	r.GET("/", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"service":   "SimpleBanking API",
			"version":   "1.0.0",
			"timestamp": time.Now().Format(time.RFC3339),
			"endpoints": gin.H{
				"health":   "/api/health",
				"swagger":  "/swagger",
				"api_spec": "/openapi.yaml",
			},
		})
	})

	authHandler := handlers.NewAuthHandler(db, cfg)
	accountHandler := handlers.NewAccountHandler(db)
	transferHandler := handlers.NewTransferHandler(db)
	transactionHandler := handlers.NewTransactionHandler(db)
	healthHandler := handlers.NewHealthHandler()

	api := r.Group("/api")
	{
		api.GET("/health", healthHandler.Health)
		api.POST("/auth/login", authHandler.Login)
		api.POST("/auth/logout", authHandler.Logout)

		protected := api.Group("")
		protected.Use(middleware.RequireAuth(db))
		{
			protected.GET("/auth/me", authHandler.GetCurrentUser)
			protected.GET("/accounts", accountHandler.GetAccounts)
			protected.GET("/accounts/:id", accountHandler.GetAccount)
			protected.POST("/transfers", transferHandler.CreateTransfer)
			protected.POST("/deposits", transactionHandler.CreateDeposit)
			protected.POST("/withdrawals", transactionHandler.CreateWithdrawal)
			protected.GET("/transactions", transactionHandler.GetTransactions)
			protected.GET("/transactions/:id", transactionHandler.GetTransaction)
		}
	}

	log.Printf("Server starting on port %s", cfg.Port)
	if err := r.Run(":" + cfg.Port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
