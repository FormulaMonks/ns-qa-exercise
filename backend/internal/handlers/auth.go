package handlers

import (
	"fmt"
	"time"

	"github.com/gin-gonic/gin"
	"go.uber.org/zap"
	"gorm.io/gorm"

	"simplebanking/internal/dto"
	"simplebanking/internal/models"
	"simplebanking/internal/services"
	"simplebanking/pkg/logger"
)

type AuthHandler struct {
	authService *services.AuthService
}

func NewAuthHandler(db *gorm.DB, config interface{}) *AuthHandler {
	return &AuthHandler{
		authService: services.NewAuthService(db, config),
	}
}

func (h *AuthHandler) Login(c *gin.Context) {
	start := time.Now()
	clientIP := c.ClientIP()
	userAgent := c.GetHeader("User-Agent")

	var req dto.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		logger.ValidationWarn("Login request validation failed",
			"username", req.Username,
			"json_binding", err.Error())

		logger.SecurityWarn("Invalid login request format",
			"invalid_login_attempt", "", clientIP,
			"Invalid JSON payload: "+err.Error())

		c.JSON(400, gin.H{"error": "Invalid request"})
		return
	}

	logger.AuthInfo("Login attempt started", req.Username, "login")

	logger.SecurityWarn("Authentication attempt",
		"login_attempt", req.Username, clientIP,
		"User-Agent: "+userAgent)

	user, token, err := h.authService.Login(req.Username, req.Password)
	duration := time.Since(start).Milliseconds()

	if err != nil {
		logger.AuthError("Login failed", req.Username, "login", err)

		logger.SecurityWarn("Failed authentication",
			"login_failure", req.Username, clientIP,
			"Reason: "+err.Error())

		c.JSON(401, gin.H{"error": err.Error()})
		return
	}

	logger.AuthInfo("Login successful", user.ID.String(), "login")

	logger.SecurityWarn("Successful authentication",
		"login_success", user.ID.String(), clientIP,
		"Username: "+user.Username+", Full Name: "+user.FullName)

	c.SetCookie("session_token", token, 900, "/", "", false, true)

	logger.AuthInfo("Session created",
		user.ID.String(), "session_create")

	logger.Log.Info("Login operation completed",
		zap.String("component", "auth"),
		zap.String("operation", "login"),
		zap.String("user_id", user.ID.String()),
		zap.String("username", user.Username),
		zap.String("client_ip", clientIP),
		zap.Int64("duration_ms", duration),
		zap.Bool("success", true),
	)

	c.JSON(200, gin.H{
		"user": user,
	})
}

func (h *AuthHandler) GetCurrentUser(c *gin.Context) {
	start := time.Now()
	clientIP := c.ClientIP()

	// Get user from context (set by auth middleware)
	userInterface, exists := c.Get("user")
	if !exists {
		logger.SecurityError("User not found in context",
			"auth_context_error", "", clientIP,
			fmt.Errorf("user not found in request context"))

		c.JSON(401, gin.H{"error": "Unauthorized"})
		return
	}

	user, ok := userInterface.(*models.User)
	if !ok {
		logger.SecurityError("Invalid user type in context",
			"auth_context_type_error", "", clientIP,
			fmt.Errorf("invalid user type in context"))

		c.JSON(500, gin.H{"error": "Internal server error"})
		return
	}

	duration := time.Since(start).Milliseconds()

	logger.AuthInfo("Current user retrieved", user.ID.String(), "get_current_user")

	logger.Log.Info("Get current user operation completed",
		zap.String("component", "auth"),
		zap.String("operation", "get_current_user"),
		zap.String("user_id", user.ID.String()),
		zap.String("username", user.Username),
		zap.String("client_ip", clientIP),
		zap.Int64("duration_ms", duration),
		zap.Bool("success", true),
	)

	c.JSON(200, gin.H{
		"user": gin.H{
			"id":       user.ID,
			"username": user.Username,
			"email":    user.Email,
			"fullName": user.FullName,
		},
	})
}

func (h *AuthHandler) Logout(c *gin.Context) {
	start := time.Now()
	clientIP := c.ClientIP()

	token, err := c.Cookie("session_token")
	if err != nil {
		logger.SecurityWarn("Logout attempt without valid session",
			"logout_unauthorized", "", clientIP,
			"No session token provided")

		c.JSON(401, gin.H{"error": "Unauthorized"})
		return
	}

	logger.AuthInfo("Logout attempt", "", "logout")

	if err := h.authService.Logout(token); err != nil {
		logger.AuthError("Logout failed", "", "logout", err)

		logger.SecurityError("Logout operation failed",
			"logout_error", "", clientIP, err)

		c.JSON(500, gin.H{"error": "Failed to logout"})
		return
	}

	duration := time.Since(start).Milliseconds()

	logger.AuthInfo("Logout successful", "", "logout")

	logger.SecurityWarn("User logged out",
		"logout_success", "", clientIP, "Session terminated")

	c.SetCookie("session_token", "", -1, "/", "", false, true)

	logger.Log.Info("Logout operation completed",
		zap.String("component", "auth"),
		zap.String("operation", "logout"),
		zap.String("client_ip", clientIP),
		zap.Int64("duration_ms", duration),
		zap.Bool("success", true),
	)

	c.JSON(200, gin.H{"message": "Logged out successfully"})
}
