package repositories

import (
	"github.com/google/uuid"
	"gorm.io/gorm"

	"simplebanking/internal/models"
)

type TransferRepository struct {
	db *gorm.DB
}

func NewTransferRepository(db *gorm.DB) *TransferRepository {
	return &TransferRepository{db: db}
}

func (r *TransferRepository) Create(transfer *models.Transfer) error {
	return r.db.Create(transfer).Error
}

func (r *TransferRepository) FindByID(id uuid.UUID) (*models.Transfer, error) {
	var transfer models.Transfer
	err := r.db.Preload("FromAccount").Preload("ToAccount").First(&transfer, "id = ?", id).Error
	return &transfer, err
}
