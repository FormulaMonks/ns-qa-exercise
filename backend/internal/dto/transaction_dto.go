package dto

import "github.com/google/uuid"

type CreateDepositRequest struct {
	AccountID   uuid.UUID `json:"accountId" binding:"required"`
	Amount      float64   `json:"amount" binding:"required"`
	Description string    `json:"description"`
}

type CreateWithdrawalRequest struct {
	AccountID   uuid.UUID `json:"accountId" binding:"required"`
	Amount      float64   `json:"amount" binding:"required"`
	Description string    `json:"description"`
}

type TransactionResponse struct {
	ID            string  `json:"id"`
	AccountID     string  `json:"accountId"`
	Type          string  `json:"type"`
	Amount        float64 `json:"amount"`
	BalanceBefore float64 `json:"balanceBefore"`
	BalanceAfter  float64 `json:"balanceAfter"`
	Description   string  `json:"description"`
	Status        string  `json:"status"`
	CreatedAt     string  `json:"createdAt"`
}
