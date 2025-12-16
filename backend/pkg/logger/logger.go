package logger

import (
	"os"
	"strings"

	"go.uber.org/zap"
	"go.uber.org/zap/zapcore"
)

var Log *zap.Logger
var Sugar *zap.SugaredLogger

func init() {
	encoderConfig := zap.NewProductionEncoderConfig()
	encoderConfig.TimeKey = "timestamp"
	encoderConfig.EncodeTime = zapcore.ISO8601TimeEncoder
	encoderConfig.LevelKey = "level"
	encoderConfig.EncodeLevel = zapcore.CapitalLevelEncoder

	level := strings.ToUpper(os.Getenv("LOG_LEVEL"))
	var zapLevel zapcore.Level
	switch level {
	case "DEBUG":
		zapLevel = zap.DebugLevel
	case "INFO":
		zapLevel = zap.InfoLevel
	case "WARN":
		zapLevel = zap.WarnLevel
	case "ERROR":
		zapLevel = zap.ErrorLevel
	case "FATAL":
		zapLevel = zap.FatalLevel
	default:
		zapLevel = zap.InfoLevel
	}

	core := zapcore.NewCore(
		zapcore.NewJSONEncoder(encoderConfig),
		zapcore.AddSync(os.Stdout),
		zapLevel,
	)

	Log = zap.New(core, zap.AddCaller(), zap.AddStacktrace(zapcore.ErrorLevel))
	Sugar = Log.Sugar()
}

func AuthInfo(message string, userID, action string) {
	Log.Info(message,
		zap.String("component", "auth"),
		zap.String("user_id", userID),
		zap.String("action", action),
	)
}

func AuthWarn(message string, userID, action, reason string) {
	Log.Warn(message,
		zap.String("component", "auth"),
		zap.String("user_id", userID),
		zap.String("action", action),
		zap.String("reason", reason),
	)
}

func AuthError(message string, userID, action string, err error) {
	Log.Error(message,
		zap.String("component", "auth"),
		zap.String("user_id", userID),
		zap.String("action", action),
		zap.Error(err),
	)
}

func TransferInfo(message string, transferID, fromAccount, toAccount string, amount float64) {
	Log.Info(message,
		zap.String("component", "transfer"),
		zap.String("transfer_id", transferID),
		zap.String("from_account", fromAccount),
		zap.String("to_account", toAccount),
		zap.Float64("amount", amount),
	)
}

func TransferDebug(message string, transferID, fromAccount, toAccount string, amount float64, details string) {
	Log.Debug(message,
		zap.String("component", "transfer"),
		zap.String("transfer_id", transferID),
		zap.String("from_account", fromAccount),
		zap.String("to_account", toAccount),
		zap.Float64("amount", amount),
		zap.String("details", details),
	)
}

func TransferError(message string, transferID, fromAccount, toAccount string, amount float64, err error) {
	Log.Error(message,
		zap.String("component", "transfer"),
		zap.String("transfer_id", transferID),
		zap.String("from_account", fromAccount),
		zap.String("to_account", toAccount),
		zap.Float64("amount", amount),
		zap.Error(err),
	)
}

func AccountInfo(message string, accountID, accountNumber, accountType string) {
	Log.Info(message,
		zap.String("component", "account"),
		zap.String("account_id", accountID),
		zap.String("account_number", accountNumber),
		zap.String("account_type", accountType),
	)
}

func AccountDebug(message string, accountID, accountNumber, accountType string, balance float64) {
	Log.Debug(message,
		zap.String("component", "account"),
		zap.String("account_id", accountID),
		zap.String("account_number", accountNumber),
		zap.String("account_type", accountType),
		zap.Float64("balance", balance),
	)
}

func SecurityWarn(message string, event, userID, ipAddress, details string) {
	Log.Warn(message,
		zap.String("component", "security"),
		zap.String("event", event),
		zap.String("user_id", userID),
		zap.String("ip_address", ipAddress),
		zap.String("details", details),
	)
}

func SecurityError(message string, event, userID, ipAddress string, err error) {
	Log.Error(message,
		zap.String("component", "security"),
		zap.String("event", event),
		zap.String("user_id", userID),
		zap.String("ip_address", ipAddress),
		zap.Error(err),
	)
}

func ValidationWarn(message string, field, value, rule, reason string) {
	Log.Warn(message,
		zap.String("component", "validation"),
		zap.String("field", field),
		zap.String("value", value),
		zap.String("rule", rule),
		zap.String("reason", reason),
	)
}

func ValidationDebug(message string, field, value, rule string) {
	Log.Debug(message,
		zap.String("component", "validation"),
		zap.String("field", field),
		zap.String("value", value),
		zap.String("rule", rule),
	)
}

func DBInfo(message string, operation, table string, duration int64) {
	Log.Info(message,
		zap.String("component", "database"),
		zap.String("operation", operation),
		zap.String("table", table),
		zap.Int64("duration_ms", duration),
	)
}

func DBDebug(message string, operation, table, query string) {
	Log.Debug(message,
		zap.String("component", "database"),
		zap.String("operation", operation),
		zap.String("table", table),
		zap.String("query", query),
	)
}

func DBError(message string, operation, table string, err error) {
	Log.Error(message,
		zap.String("component", "database"),
		zap.String("operation", operation),
		zap.String("table", table),
		zap.Error(err),
	)
}
