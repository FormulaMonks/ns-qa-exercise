package services

import (
	"crypto/rand"
	"encoding/hex"
	"errors"
	"time"

	"gorm.io/gorm"

	"simplebanking/internal/models"
	"simplebanking/internal/repositories"
	"simplebanking/pkg/utils"
)

type AuthService struct {
	userRepo    *repositories.UserRepository
	sessionRepo *repositories.SessionRepository
	config      interface{}
}

func NewAuthService(db *gorm.DB, config interface{}) *AuthService {
	return &AuthService{
		userRepo:    repositories.NewUserRepository(db),
		sessionRepo: repositories.NewSessionRepository(db),
		config:      config,
	}
}

func (s *AuthService) Login(username, password string) (*models.User, string, error) {
	user, err := s.userRepo.FindByUsername(username)
	if err != nil {
		return nil, "", errors.New("invalid credentials")
	}

	if !utils.CheckPasswordHash(password, user.PasswordHash) {
		return nil, "", errors.New("invalid credentials")
	}

	token, err := s.generateSessionToken()
	if err != nil {
		return nil, "", err
	}

	session := &models.Session{
		ID:           utils.GenerateUUID(),
		UserID:       user.ID,
		SessionToken: token,
		ExpiresAt:    time.Now().Add(15 * time.Minute),
		LastActivity: time.Now(),
	}

	if err := s.sessionRepo.Create(session); err != nil {
		return nil, "", err
	}

	return user, token, nil
}

func (s *AuthService) Logout(token string) error {
	return s.sessionRepo.Delete(token)
}

func (s *AuthService) generateSessionToken() (string, error) {
	bytes := make([]byte, 32)
	if _, err := rand.Read(bytes); err != nil {
		return "", err
	}
	return hex.EncodeToString(bytes), nil
}
