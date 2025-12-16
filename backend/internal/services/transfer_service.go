package services

import (
	"errors"
	"fmt"
	"strings"

	"github.com/google/uuid"
	"gorm.io/gorm"

	"simplebanking/internal/models"
	"simplebanking/internal/repositories"
	"simplebanking/internal/validators"
	"simplebanking/pkg/logger"
	"simplebanking/pkg/utils"
)

type TransferService struct {
	accountRepo  *repositories.AccountRepository
	transferRepo *repositories.TransferRepository
	txnRepo      *repositories.TransactionRepository
	validator    *validators.TransferValidator
	db           *gorm.DB
}

func NewTransferService(db *gorm.DB) *TransferService {
	return &TransferService{
		accountRepo:  repositories.NewAccountRepository(db),
		transferRepo: repositories.NewTransferRepository(db),
		txnRepo:      repositories.NewTransactionRepository(db),
		validator:    validators.NewTransferValidator(),
		db:           db,
	}
}

func (s *TransferService) resolveAccountID(accountIdentifier string) (uuid.UUID, error) {
	accountIdentifier = strings.TrimSpace(accountIdentifier)

	if accountID, err := uuid.Parse(accountIdentifier); err == nil {
		return accountID, nil
	}

	account, err := s.accountRepo.FindByAccountNumber(accountIdentifier)
	if err != nil {
		return uuid.Nil, errors.New("account not found")
	}

	return account.ID, nil
}

func (s *TransferService) CreateTransferFromStrings(fromAccountIdentifier, toAccountIdentifier string, amount float64, description string, userID uuid.UUID) (*models.Transfer, error) {
	fromAccountID, err := s.resolveAccountID(fromAccountIdentifier)
	if err != nil {
		return nil, errors.New("invalid from account: " + err.Error())
	}

	toAccountID, err := s.resolveAccountID(toAccountIdentifier)
	if err != nil {
		return nil, errors.New("invalid to account: " + err.Error())
	}

	return s.CreateTransfer(fromAccountID, toAccountID, amount, description, userID)
}

func (s *TransferService) CreateTransfer(fromAccountID, toAccountID uuid.UUID, amount float64, description string, userID uuid.UUID) (*models.Transfer, error) {
	logger.TransferDebug("Starting transfer validation",
		"", fromAccountID.String(), toAccountID.String(), amount,
		"Validating business rules")

	if err := s.validator.ValidateTransfer(fromAccountID, toAccountID, amount); err != nil {
		logger.ValidationWarn("Transfer amount validation failed",
			"amount", fmt.Sprintf("%.2f", amount),
			"limits", "1.00-5000.00")
		return nil, err
	}

	logger.ValidationDebug("Transfer amount validation passed",
		"amount", fmt.Sprintf("%.2f", amount), "within_limits")

	fromAccount, err := s.accountRepo.FindByID(fromAccountID)
	if err != nil {
		logger.TransferError("From account not found",
			"", fromAccountID.String(), toAccountID.String(), amount, err)
		return nil, errors.New("from account not found")
	}

	logger.AccountDebug("From account loaded",
		fromAccountID.String(), fromAccount.AccountNumber,
		fromAccount.AccountType, fromAccount.Balance)

	if fromAccount.UserID != userID {
		logger.SecurityWarn("Unauthorized account access attempt",
			"ownership_violation", userID.String(), "",
			"User attempted to access account: "+fromAccount.AccountNumber)
		return nil, errors.New("forbidden")
	}

	logger.SecurityWarn("Account ownership validated",
		"ownership_check", userID.String(), "",
		"User owns account: "+fromAccount.AccountNumber)

	toAccount, err := s.accountRepo.FindByID(toAccountID)
	if err != nil {
		logger.TransferError("To account not found",
			"", fromAccountID.String(), toAccountID.String(), amount, err)
		return nil, errors.New("to account not found")
	}

	logger.AccountDebug("To account loaded",
		toAccountID.String(), toAccount.AccountNumber,
		toAccount.AccountType, toAccount.Balance)

	if fromAccount.Status != "active" {
		logger.ValidationWarn("From account status validation failed",
			"account_status", fromAccount.Status,
			"required", "active")
		return nil, errors.New("from account is not active")
	}

	if toAccount.Status != "active" {
		logger.ValidationWarn("To account status validation failed",
			"account_status", toAccount.Status,
			"required", "active")
		return nil, errors.New("to account is not active")
	}

	logger.ValidationDebug("Account status validation passed",
		"account_status", "both_active", "status_check")

	if fromAccount.AccountType == "credit" {
		logger.ValidationWarn("Account type business rule violated",
			"account_type", fromAccount.AccountType,
			"rule", "credit_accounts_cannot_send_transfers")
		return nil, errors.New("cannot transfer from credit account")
	}

	if fromAccount.AccountType == "savings" {
		logger.ValidationWarn("Account type business rule check",
			"account_type", fromAccount.AccountType,
			"rule", "savings_accounts_limited_transfers")
	}

	logger.ValidationDebug("Account type business rules validated",
		"account_types", fromAccount.AccountType+","+toAccount.AccountType, "type_check")

	logger.ValidationDebug("Balance validation passed",
		"balance_check", fmt.Sprintf("%.2f >= %.2f", fromAccount.Balance, amount), "sufficient_balance")

	fromBalanceBefore := fromAccount.Balance
	toBalanceBefore := toAccount.Balance

	fromAccount.Balance -= amount
	toAccount.Balance += amount

	logger.AccountDebug("Balance calculation completed",
		fromAccountID.String(), fromAccount.AccountNumber,
		fromAccount.AccountType, fromAccount.Balance)

	logger.AccountDebug("Balance calculation completed",
		toAccountID.String(), toAccount.AccountNumber,
		toAccount.AccountType, toAccount.Balance)

	if err := s.accountRepo.Update(fromAccount); err != nil {
		logger.DBError("Failed to update from account balance",
			"update", "accounts", err)
		return nil, err
	}
	if err := s.accountRepo.Update(toAccount); err != nil {
		logger.DBError("Failed to update to account balance",
			"update", "accounts", err)
		return nil, err
	}

	logger.DBInfo("Account balances updated successfully",
		"update", "accounts", 0)

	transferType := "internal"

	transfer := &models.Transfer{
		ID:            utils.GenerateUUID(),
		FromAccountID: fromAccountID,
		ToAccountID:   toAccountID,
		Amount:        amount,
		Description:   description,
		TransferType:  transferType,
		Status:        "completed",
	}

	logger.TransferDebug("Transfer record created",
		transfer.ID.String(), fromAccount.AccountNumber, toAccount.AccountNumber, amount,
		"Status: "+transfer.Status+", Type: "+transfer.TransferType)

	if err := s.transferRepo.Create(transfer); err != nil {
		logger.DBError("Failed to create transfer record",
			"insert", "transfers", err)
		return nil, err
	}

	logger.DBInfo("Transfer record saved successfully",
		"insert", "transfers", 0)

	fromTxn := &models.Transaction{
		ID:               utils.GenerateUUID(),
		AccountID:        fromAccountID,
		Type:             "transfer",
		Amount:           -amount,
		BalanceBefore:    fromBalanceBefore,
		BalanceAfter:     fromAccount.Balance,
		Description:      description,
		Status:           "completed",
		RelatedAccountID: &toAccountID,
		TransferID:       &transfer.ID,
	}

	toTxn := &models.Transaction{
		ID:               utils.GenerateUUID(),
		AccountID:        toAccountID,
		Type:             "transfer",
		Amount:           amount,
		BalanceBefore:    toBalanceBefore,
		BalanceAfter:     toAccount.Balance,
		Description:      description,
		Status:           "completed",
		RelatedAccountID: &fromAccountID,
		TransferID:       &transfer.ID,
	}

	logger.TransferDebug("Transaction records prepared",
		transfer.ID.String(), fromAccount.AccountNumber, toAccount.AccountNumber, amount,
		fmt.Sprintf("FromTxn: %.2f->%.2f, ToTxn: %.2f->%.2f", fromBalanceBefore, fromAccount.Balance, toBalanceBefore, toAccount.Balance))

	if err := s.txnRepo.Create(fromTxn); err != nil {
		logger.DBError("Failed to create from transaction record",
			"insert", "transactions", err)
		return nil, err
	}
	if err := s.txnRepo.Create(toTxn); err != nil {
		logger.DBError("Failed to create to transaction record",
			"insert", "transactions", err)
		return nil, err
	}

	logger.DBInfo("Transaction records saved successfully",
		"insert", "transactions", 0)

	logger.TransferInfo("Transfer completed successfully",
		transfer.ID.String(), fromAccount.AccountNumber, toAccount.AccountNumber, amount)

	return transfer, nil
}
