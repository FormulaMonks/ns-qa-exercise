package middleware

import (
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"simplebanking/internal/models"
)

func RequireAuth(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		token, err := c.Cookie("session_token")
		if err != nil {
			c.JSON(401, gin.H{"error": "Unauthorized"})
			c.Abort()
			return
		}

		var session models.Session
		if err := db.Where("session_token = ?", token).First(&session).Error; err != nil {
			c.JSON(401, gin.H{"error": "Invalid session"})
			c.Abort()
			return
		}

		// Load the full user object
		var user models.User
		if err := db.First(&user, session.UserID).Error; err != nil {
			c.JSON(401, gin.H{"error": "User not found"})
			c.Abort()
			return
		}

		c.Set("userID", session.UserID)
		c.Set("user", &user)
		c.Next()
	}
}
