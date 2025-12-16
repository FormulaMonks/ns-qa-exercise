package dto

type CreateTransferRequest struct {
	FromAccountID string  `json:"fromAccountId" binding:"required"`
	ToAccountID   string  `json:"toAccountId" binding:"required"`
	Amount        float64 `json:"amount" binding:"required"`
	Description   string  `json:"description"`
}

type TransferResponse struct {
	ID            string  `json:"id"`
	FromAccountID string  `json:"fromAccountId"`
	ToAccountID   string  `json:"toAccountId"`
	Amount        float64 `json:"amount"`
	Description   string  `json:"description"`
	TransferType  string  `json:"transferType"`
	Status        string  `json:"status"`
	CreatedAt     string  `json:"createdAt"`
}
