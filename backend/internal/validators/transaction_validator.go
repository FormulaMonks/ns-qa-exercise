package validators

import (
	"errors"
)

type TransactionValidator struct{}

func NewTransactionValidator() *TransactionValidator {
	return &TransactionValidator{}
}

func (v *TransactionValidator) ValidateDeposit(amount float64) error {
	if amount < 10.00 || amount > 10000.00 {
		return errors.New("deposit amount must be between $10.00 and $10,000.00")
	}
	return nil
}

func (v *TransactionValidator) ValidateWithdrawal(amount float64) error {
	if amount < 20.00 || amount > 2000.00 {
		return errors.New("withdrawal amount must be between $20.00 and $2,000.00")
	}
	return nil
}
