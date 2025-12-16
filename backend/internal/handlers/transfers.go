package handlers

import (
	"fmt"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"go.uber.org/zap"
	"gorm.io/gorm"

	"simplebanking/internal/dto"
	"simplebanking/internal/services"
	"simplebanking/pkg/logger"
)

type TransferHandler struct {
	transferService *services.TransferService
}

func NewTransferHandler(db *gorm.DB) *TransferHandler {
	return &TransferHandler{
		transferService: services.NewTransferService(db),
	}
}

func (h *TransferHandler) CreateTransfer(c *gin.Context) {
	start := time.Now()
	clientIP := c.ClientIP()

	userID, exists := c.Get("userID")
	if !exists {
		logger.SecurityWarn("Unauthorized transfer attempt",
			"transfer_unauthorized", "", clientIP,
			"No valid user session")

		c.JSON(401, gin.H{"error": "Unauthorized"})
		return
	}

	userIDStr := userID.(uuid.UUID).String()

	var req dto.CreateTransferRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		logger.ValidationWarn("Transfer request validation failed",
			"fromAccountId", req.FromAccountID,
			"json_binding", err.Error())

		logger.TransferError("Invalid transfer request format",
			"", req.FromAccountID, req.ToAccountID, req.Amount, err)

		c.JSON(400, gin.H{"error": "Invalid request"})
		return
	}

	logger.TransferInfo("Transfer request received",
		"", req.FromAccountID, req.ToAccountID, req.Amount)

	logger.TransferDebug("Transfer validation starting",
		"", req.FromAccountID, req.ToAccountID, req.Amount,
		"User: "+userIDStr+", Description: "+req.Description)

	transfer, err := h.transferService.CreateTransferFromStrings(
		req.FromAccountID,
		req.ToAccountID,
		req.Amount,
		req.Description,
		userID.(uuid.UUID),
	)

	duration := time.Since(start).Milliseconds()

	if err != nil {
		logger.TransferError("Transfer creation failed",
			"", req.FromAccountID, req.ToAccountID, req.Amount, err)

		logger.SecurityWarn("Failed transfer attempt",
			"transfer_failure", userIDStr, clientIP,
			"From: "+req.FromAccountID+", To: "+req.ToAccountID+", Error: "+err.Error())

		c.JSON(400, gin.H{"error": err.Error()})
		return
	}

	logger.TransferInfo("Transfer completed successfully",
		transfer.ID.String(), req.FromAccountID, req.ToAccountID, req.Amount)

	logger.SecurityWarn("Transfer executed",
		"transfer_success", userIDStr, clientIP,
		"Transfer ID: "+transfer.ID.String()+", Amount: $"+fmt.Sprintf("%.2f", req.Amount))

	logger.Log.Info("Transfer operation completed",
		zap.String("component", "transfer"),
		zap.String("operation", "create_transfer"),
		zap.String("transfer_id", transfer.ID.String()),
		zap.String("user_id", userIDStr),
		zap.String("from_account", req.FromAccountID),
		zap.String("to_account", req.ToAccountID),
		zap.Float64("amount", req.Amount),
		zap.String("description", req.Description),
		zap.String("status", transfer.Status),
		zap.String("transfer_type", transfer.TransferType),
		zap.String("client_ip", clientIP),
		zap.Int64("duration_ms", duration),
		zap.Bool("success", true),
	)

	c.JSON(201, gin.H{"transfer": transfer})
}
