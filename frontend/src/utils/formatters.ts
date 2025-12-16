export const formatCurrency = (amount: number): string => {
  return `$${amount.toFixed(2)}`;
}

export const formatDate = (date: string): string => {
  return new Date(date).toLocaleString();
}
