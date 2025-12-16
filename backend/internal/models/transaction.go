package models

import (
	"time"

	"github.com/google/uuid"
)

type Transaction struct {
	ID               uuid.UUID  `json:"id" gorm:"type:uuid;primary_key"`
	AccountID        uuid.UUID  `json:"accountId" gorm:"type:uuid;not null"`
	Type             string     `json:"type" gorm:"type:varchar(20);not null"`
	Amount           float64    `json:"amount" gorm:"type:numeric(15,2);not null"`
	BalanceBefore    float64    `json:"balanceBefore" gorm:"type:numeric(15,2);not null"`
	BalanceAfter     float64    `json:"balanceAfter" gorm:"type:numeric(15,2);not null"`
	Description      string     `json:"description" gorm:"type:text"`
	Status           string     `json:"status" gorm:"type:varchar(20);not null;default:'completed'"`
	RelatedAccountID *uuid.UUID `json:"relatedAccountId,omitempty" gorm:"type:uuid"`
	TransferID       *uuid.UUID `json:"transferId,omitempty" gorm:"type:uuid"`
	CreatedAt        time.Time  `json:"createdAt" gorm:"default:CURRENT_TIMESTAMP"`
	Account          *Account   `json:"account,omitempty" gorm:"foreignKey:AccountID"`
}

func (Transaction) TableName() string {
	return "transactions"
}
