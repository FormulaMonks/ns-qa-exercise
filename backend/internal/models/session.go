package models

import (
	"time"

	"github.com/google/uuid"
)

type Session struct {
	ID           uuid.UUID `json:"id" gorm:"type:uuid;primary_key"`
	UserID       uuid.UUID `json:"userId" gorm:"type:uuid;not null"`
	SessionToken string    `json:"-" gorm:"type:varchar(255);unique;not null"`
	ExpiresAt    time.Time `json:"expiresAt" gorm:"not null"`
	LastActivity time.Time `json:"lastActivity" gorm:"default:CURRENT_TIMESTAMP"`
	CreatedAt    time.Time `json:"createdAt" gorm:"default:CURRENT_TIMESTAMP"`
	User         *User     `json:"user,omitempty" gorm:"foreignKey:UserID"`
}

func (Session) TableName() string {
	return "sessions"
}
