package utils

import "fmt"

func FormatCurrency(amount float64) string {
	return fmt.Sprintf("$%.2f", amount)
}
