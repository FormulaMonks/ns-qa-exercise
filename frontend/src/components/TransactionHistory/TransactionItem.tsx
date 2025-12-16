import { formatCurrency, formatDate } from '../../utils/formatters'

interface Transaction {
  id: string
  accountId: string
  type: string
  amount: number
  balanceBefore: number
  balanceAfter: number
  description?: string
  status: string
  createdAt: string
  relatedAccountId?: string
  transferId?: string
  account?: {
    accountNumber: string
    accountType: string
  }
}

interface TransactionItemProps {
  transaction: Transaction
  userAccounts?: Array<{
    id: string
    accountNumber: string
    accountType: string
  }>
  testId?: string
}

export default function TransactionItem({ transaction, userAccounts, testId }: TransactionItemProps) {
  const getRelatedAccountInfo = () => {
    if (transaction.type !== 'transfer' || !transaction.relatedAccountId) {
      return null
    }

    const relatedAccount = userAccounts?.find(acc => acc.id === transaction.relatedAccountId)
    if (relatedAccount) {
      return {
        accountNumber: relatedAccount.accountNumber,
        accountType: relatedAccount.accountType
      }
    }
    return null
  }

  const getTransferDescription = () => {
    if (transaction.type !== 'transfer') {
      return transaction.description || ''
    }

    const relatedInfo = getRelatedAccountInfo()
    const isOutgoing = transaction.amount < 0

    if (relatedInfo) {
      const direction = isOutgoing ? 'to' : 'from'
      return `Transfer ${direction} ${relatedInfo.accountNumber} (${relatedInfo.accountType})`
    } else if (transaction.relatedAccountId) {
      const direction = isOutgoing ? 'to' : 'from'
      return `Transfer ${direction} external account`
    } else {
      return transaction.description || 'Transfer'
    }
  }
  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'deposit':
        return (
          <div className="w-8 h-8 bg-emerald-900/30 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
        )
      case 'withdrawal':
        return (
          <div className="w-8 h-8 bg-rose-900/30 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </div>
        )
      case 'transfer':
        return (
          <div className="w-8 h-8 bg-violet-900/30 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
            </svg>
          </div>
        )
      default:
        return (
          <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
          </div>
        )
    }
  }

  const getAmountColor = (type: string) => {
    switch (type) {
      case 'deposit':
        return 'text-emerald-400'
      case 'withdrawal':
        return 'text-rose-400'
      case 'transfer':
        return transaction.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'
      default:
        return 'text-slate-300'
    }
  }

  const getAmountPrefix = (type: string) => {
    if (type === 'deposit') return '+'
    if (type === 'withdrawal') return '-'
    if (type === 'transfer') return transaction.amount >= 0 ? '+' : '-'
    return ''
  }

  return (
    <div
      className="flex items-center justify-between p-4 bg-slate-900 border border-slate-600 rounded-lg hover:shadow-md hover:border-slate-500 transition-all"
      data-testid={testId}
    >
      <div className="flex items-center space-x-4">
        {getTransactionIcon(transaction.type)}

        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2">
            <p className="text-sm font-medium text-slate-100 capitalize">
              {transaction.type}
            </p>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              transaction.status === 'completed'
                ? 'bg-emerald-900/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-amber-900/20 text-amber-300 border border-amber-500/30'
            }`}>
              {transaction.status}
            </span>
          </div>

          <p className="text-sm text-slate-300 truncate" title={getTransferDescription()}>
            {getTransferDescription()}
          </p>

          <div className="flex items-center text-xs text-slate-400 space-x-4">
            <span>{formatDate(transaction.createdAt)}</span>
            <span>ID: {transaction.id.slice(0, 8)}...</span>
          </div>
        </div>
      </div>

      <div className="text-right">
        <p className={`text-lg font-semibold ${getAmountColor(transaction.type)}`}>
          {getAmountPrefix(transaction.type)}{formatCurrency(Math.abs(transaction.amount))}
        </p>
        <p className="text-sm text-slate-400">
          Balance: {formatCurrency(transaction.balanceAfter)}
        </p>
      </div>
    </div>
  )
}