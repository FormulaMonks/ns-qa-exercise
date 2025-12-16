package validators

import (
	"errors"

	"github.com/google/uuid"
)

type TransferValidator struct{}

func NewTransferValidator() *TransferValidator {
	return &TransferValidator{}
}

func (v *TransferValidator) ValidateTransfer(fromAccountID, toAccountID uuid.UUID, amount float64) error {
	if amount < 1.00 || amount > 5000.00 {
		return errors.New("transfer amount must be between $1.00 and $5,000.00")
	}
	return nil
}

func (v *TransferValidator) ValidateAmount(amount float64) error {
	if amount < 1.00 || amount > 5000.00 {
		return errors.New("transfer amount must be between $1.00 and $5,000.00")
	}
	return nil
}
