package repositories

import (
	"github.com/google/uuid"
	"gorm.io/gorm"

	"simplebanking/internal/models"
)

type AccountRepository struct {
	db *gorm.DB
}

func NewAccountRepository(db *gorm.DB) *AccountRepository {
	return &AccountRepository{db: db}
}

func (r *AccountRepository) FindByUserID(userID uuid.UUID) ([]models.Account, error) {
	var accounts []models.Account
	err := r.db.Where("user_id = ?", userID).
		Order("CASE account_type WHEN 'checking' THEN 1 WHEN 'savings' THEN 2 WHEN 'credit' THEN 3 ELSE 4 END").
		Find(&accounts).Error
	return accounts, err
}

func (r *AccountRepository) FindByID(id uuid.UUID) (*models.Account, error) {
	var account models.Account
	err := r.db.Preload("User").First(&account, "id = ?", id).Error
	return &account, err
}

func (r *AccountRepository) FindByAccountNumber(accountNumber string) (*models.Account, error) {
	var account models.Account
	err := r.db.Preload("User").First(&account, "account_number = ?", accountNumber).Error
	return &account, err
}

func (r *AccountRepository) Update(account *models.Account) error {
	return r.db.Save(account).Error
}

func (r *AccountRepository) Create(account *models.Account) error {
	return r.db.Create(account).Error
}
