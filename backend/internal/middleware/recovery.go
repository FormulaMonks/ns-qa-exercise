package middleware

import (
	"fmt"
	"runtime/debug"

	"github.com/gin-gonic/gin"
)

func Recovery() gin.HandlerFunc {
	return func(c *gin.Context) {
		defer func() {
			if err := recover(); err != nil {
				c.JSON(500, gin.H{
					"error": fmt.Sprintf("%v", err),
					"stack": string(debug.Stack()),
				})
				c.Abort()
			}
		}()
		c.Next()
	}
}
