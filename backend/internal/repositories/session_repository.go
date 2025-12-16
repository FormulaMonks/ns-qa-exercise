package repositories

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"

	"simplebanking/internal/models"
)

type SessionRepository struct {
	db *gorm.DB
}

func NewSessionRepository(db *gorm.DB) *SessionRepository {
	return &SessionRepository{db: db}
}

func (r *SessionRepository) Create(session *models.Session) error {
	return r.db.Create(session).Error
}

func (r *SessionRepository) FindByToken(token string) (*models.Session, error) {
	var session models.Session
	err := r.db.Where("session_token = ?", token).First(&session).Error
	return &session, err
}

func (r *SessionRepository) Delete(token string) error {
	return r.db.Where("session_token = ?", token).Delete(&models.Session{}).Error
}

func (r *SessionRepository) DeleteByUserID(userID uuid.UUID) error {
	return r.db.Where("user_id = ?", userID).Delete(&models.Session{}).Error
}

func (r *SessionRepository) UpdateActivity(token string) error {
	return r.db.Model(&models.Session{}).Where("session_token = ?", token).Update("last_activity", time.Now()).Error
}
