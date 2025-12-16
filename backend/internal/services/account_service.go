package services

import (
	"github.com/google/uuid"
	"gorm.io/gorm"

	"simplebanking/internal/models"
	"simplebanking/internal/repositories"
)

type AccountService struct {
	accountRepo *repositories.AccountRepository
}

func NewAccountService(db *gorm.DB) *AccountService {
	return &AccountService{
		accountRepo: repositories.NewAccountRepository(db),
	}
}

func (s *AccountService) GetAccountsByUserID(userID uuid.UUID) ([]models.Account, error) {
	return s.accountRepo.FindByUserID(userID)
}

func (s *AccountService) GetAccountByID(accountID uuid.UUID) (*models.Account, error) {
	return s.accountRepo.FindByID(accountID)
}
