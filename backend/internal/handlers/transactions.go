package handlers

import (
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"

	"simplebanking/internal/dto"
	"simplebanking/internal/models"
	"simplebanking/internal/services"
)

type TransactionHandler struct {
	transactionService *services.TransactionService
}

func NewTransactionHandler(db *gorm.DB) *TransactionHandler {
	return &TransactionHandler{
		transactionService: services.NewTransactionService(db),
	}
}

func (h *TransactionHandler) CreateDeposit(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(401, gin.H{"error": "Unauthorized"})
		return
	}

	var req dto.CreateDepositRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"error": "Invalid request"})
		return
	}

	transaction, err := h.transactionService.CreateDeposit(
		req.AccountID,
		req.Amount,
		req.Description,
		userID.(uuid.UUID),
	)
	if err != nil {
		c.JSON(400, gin.H{"error": err.Error()})
		return
	}

	c.JSON(201, gin.H{"transaction": transaction})
}

func (h *TransactionHandler) CreateWithdrawal(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(401, gin.H{"error": "Unauthorized"})
		return
	}

	var req dto.CreateWithdrawalRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"error": "Invalid request"})
		return
	}

	transaction, err := h.transactionService.CreateWithdrawal(
		req.AccountID,
		req.Amount,
		req.Description,
		userID.(uuid.UUID),
	)
	if err != nil {
		c.JSON(400, gin.H{"error": err.Error()})
		return
	}

	c.JSON(201, gin.H{"transaction": transaction})
}

func (h *TransactionHandler) GetTransactions(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(401, gin.H{"error": "Unauthorized"})
		return
	}

	accountIDStr := c.Query("accountId")
	limitStr := c.Query("limit")
	offsetStr := c.Query("offset")

	limit := 0
	offset := 0

	if limitStr != "" {
		limit, _ = strconv.Atoi(limitStr)
	}
	if offsetStr != "" {
		offset, _ = strconv.Atoi(offsetStr)
	}

	var transactions []models.Transaction
	var err error

	if accountIDStr == "" {
		// Get transactions from all user accounts
		transactions, err = h.transactionService.GetAllUserTransactions(userID.(uuid.UUID), limit, offset)
	} else {
		// Get transactions from specific account
		accountID, parseErr := uuid.Parse(accountIDStr)
		if parseErr != nil {
			c.JSON(400, gin.H{"error": "Invalid account ID"})
			return
		}
		transactions, err = h.transactionService.GetTransactions(accountID, userID.(uuid.UUID), limit, offset)
	}

	if err != nil {
		c.JSON(400, gin.H{"error": err.Error()})
		return
	}

	c.JSON(200, gin.H{"transactions": transactions})
}

func (h *TransactionHandler) GetTransaction(c *gin.Context) {
	transactionID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(400, gin.H{"error": "Invalid transaction ID"})
		return
	}

	transaction, err := h.transactionService.GetTransaction(transactionID)
	if err != nil {
		c.JSON(404, gin.H{"error": "Transaction not found"})
		return
	}

	c.JSON(200, gin.H{"transaction": transaction})
}
