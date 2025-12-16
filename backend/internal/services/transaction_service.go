package services

import (
	"errors"

	"github.com/google/uuid"
	"gorm.io/gorm"

	"simplebanking/internal/models"
	"simplebanking/internal/repositories"
	"simplebanking/internal/validators"
	"simplebanking/pkg/utils"
)

type TransactionService struct {
	accountRepo *repositories.AccountRepository
	txnRepo     *repositories.TransactionRepository
	validator   *validators.TransactionValidator
}

func NewTransactionService(db *gorm.DB) *TransactionService {
	return &TransactionService{
		accountRepo: repositories.NewAccountRepository(db),
		txnRepo:     repositories.NewTransactionRepository(db),
		validator:   validators.NewTransactionValidator(),
	}
}

func (s *TransactionService) CreateDeposit(accountID uuid.UUID, amount float64, description string, userID uuid.UUID) (*models.Transaction, error) {
	if err := s.validator.ValidateDeposit(amount); err != nil {
		return nil, err
	}

	account, err := s.accountRepo.FindByID(accountID)
	if err != nil {
		return nil, errors.New("account not found")
	}

	if account.UserID != userID {
		return nil, errors.New("forbidden")
	}

	if account.Status != "active" {
		return nil, errors.New("account is not active")
	}

	balanceBefore := account.Balance
	account.Balance += amount

	if err := s.accountRepo.Update(account); err != nil {
		return nil, err
	}

	transaction := &models.Transaction{
		ID:            utils.GenerateUUID(),
		AccountID:     accountID,
		Type:          "deposit",
		Amount:        amount,
		BalanceBefore: balanceBefore,
		BalanceAfter:  account.Balance,
		Description:   description,
		Status:        "completed",
	}

	if err := s.txnRepo.Create(transaction); err != nil {
		return nil, err
	}

	return transaction, nil
}

func (s *TransactionService) CreateWithdrawal(accountID uuid.UUID, amount float64, description string, userID uuid.UUID) (*models.Transaction, error) {
	if err := s.validator.ValidateWithdrawal(amount); err != nil {
		return nil, err
	}

	account, err := s.accountRepo.FindByID(accountID)
	if err != nil {
		return nil, errors.New("account not found")
	}

	if account.UserID != userID {
		return nil, errors.New("forbidden")
	}

	if account.Status != "active" {
		return nil, errors.New("account is not active")
	}

	balanceBefore := account.Balance
	account.Balance -= amount

	if err := s.accountRepo.Update(account); err != nil {
		return nil, err
	}

	transaction := &models.Transaction{
		ID:            utils.GenerateUUID(),
		AccountID:     accountID,
		Type:          "withdrawal",
		Amount:        -amount,
		BalanceBefore: balanceBefore,
		BalanceAfter:  account.Balance,
		Description:   description,
		Status:        "completed",
	}

	if err := s.txnRepo.Create(transaction); err != nil {
		return nil, err
	}

	return transaction, nil
}

func (s *TransactionService) GetTransactions(accountID uuid.UUID, userID uuid.UUID, limit, offset int) ([]models.Transaction, error) {
	account, err := s.accountRepo.FindByID(accountID)
	if err != nil {
		return nil, errors.New("account not found")
	}

	if account.UserID != userID {
		return nil, errors.New("forbidden")
	}

	transactions, err := s.txnRepo.FindByAccountID(accountID, limit, offset)
	if err != nil {
		return nil, err
	}

	for i := range transactions {
		if transactions[i].Type == "transfer" && transactions[i].RelatedAccountID != nil {
			relatedAccount, err := s.accountRepo.FindByID(*transactions[i].RelatedAccountID)
			if err == nil {
				transactions[i].Account = relatedAccount
			}
		}
	}

	return transactions, nil
}

func (s *TransactionService) GetAllUserTransactions(userID uuid.UUID, limit, offset int) ([]models.Transaction, error) {
	transactions, err := s.txnRepo.FindByUserID(userID, limit, offset)
	if err != nil {
		return nil, err
	}

	for i := range transactions {
		if transactions[i].Type == "transfer" && transactions[i].RelatedAccountID != nil {
			relatedAccount, err := s.accountRepo.FindByID(*transactions[i].RelatedAccountID)
			if err == nil {
				transactions[i].Account = relatedAccount
			}
		}
	}

	return transactions, nil
}

func (s *TransactionService) GetTransaction(transactionID uuid.UUID) (*models.Transaction, error) {
	return s.txnRepo.FindByID(transactionID)
}
