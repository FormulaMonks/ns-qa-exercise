package models

import (
	"time"

	"github.com/google/uuid"
)

type Transfer struct {
	ID            uuid.UUID `json:"id" gorm:"type:uuid;primary_key"`
	FromAccountID uuid.UUID `json:"fromAccountId" gorm:"type:uuid;not null"`
	ToAccountID   uuid.UUID `json:"toAccountId" gorm:"type:uuid;not null"`
	Amount        float64   `json:"amount" gorm:"type:numeric(15,2);not null"`
	Description   string    `json:"description" gorm:"type:text"`
	TransferType  string    `json:"transferType" gorm:"type:varchar(20);not null"`
	Status        string    `json:"status" gorm:"type:varchar(20);not null;default:'completed'"`
	CreatedAt     time.Time `json:"createdAt" gorm:"default:CURRENT_TIMESTAMP"`
	FromAccount   *Account  `json:"fromAccount,omitempty" gorm:"foreignKey:FromAccountID"`
	ToAccount     *Account  `json:"toAccount,omitempty" gorm:"foreignKey:ToAccountID"`
}

func (Transfer) TableName() string {
	return "transfers"
}
