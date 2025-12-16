package models

import (
	"time"

	"github.com/google/uuid"
)

type Account struct {
	ID            uuid.UUID `json:"id" gorm:"type:uuid;primary_key"`
	UserID        uuid.UUID `json:"userId" gorm:"type:uuid;not null"`
	AccountNumber string    `json:"accountNumber" gorm:"type:varchar(10);unique;not null"`
	AccountType   string    `json:"accountType" gorm:"type:varchar(20);not null"`
	Balance       float64   `json:"balance" gorm:"type:numeric(15,2);not null;default:0.00"`
	Currency      string    `json:"currency" gorm:"type:varchar(3);not null;default:'USD'"`
	Status        string    `json:"status" gorm:"type:varchar(20);not null;default:'active'"`
	CreatedAt     time.Time `json:"createdAt" gorm:"default:CURRENT_TIMESTAMP"`
	UpdatedAt     time.Time `json:"updatedAt" gorm:"default:CURRENT_TIMESTAMP"`
	User          *User     `json:"user,omitempty" gorm:"foreignKey:UserID"`
}

func (Account) TableName() string {
	return "accounts"
}
