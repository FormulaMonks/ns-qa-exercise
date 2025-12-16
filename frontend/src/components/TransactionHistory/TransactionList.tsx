import TransactionItem from './TransactionItem'
import Button from '../UI/Button'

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
}

interface TransactionListProps {
  transactions: Transaction[]
  loading: boolean
  hasMore: boolean
  onLoadMore: () => void
  userAccounts?: Array<{
    id: string
    accountNumber: string
    accountType: string
  }>
  testId?: string
}

export default function TransactionList({
  transactions,
  loading,
  hasMore,
  onLoadMore,
  userAccounts,
  testId
}: TransactionListProps) {
  if (loading && transactions.length === 0) {
    return (
      <div className="bg-slate-800 rounded-lg shadow-sm border border-slate-700 p-8" data-testid={testId}>
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-400"></div>
          <span className="ml-3 text-slate-300">Loading transactions...</span>
        </div>
      </div>
    )
  }

  if (transactions.length === 0) {
    return (
      <div className="bg-slate-800 rounded-lg shadow-sm border border-slate-700 p-8 text-center" data-testid={testId}>
        <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-slate-200 mb-2">No transactions found</h3>
        <p className="text-slate-400">
          No transactions match your current filter criteria. Try adjusting your filters or check back later.
        </p>
      </div>
    )
  }

  return (
    <div className="bg-slate-800 rounded-lg shadow-sm border border-slate-700" data-testid={testId}>
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-slate-100">
            Transaction History
          </h3>
          <span className="text-sm text-slate-400">
            {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      <div className="divide-y divide-slate-700">
        {transactions.map((transaction, index) => (
          <div key={transaction.id} className="p-4">
            <TransactionItem
              transaction={transaction}
              userAccounts={userAccounts}
              testId={`transaction-item-${index}`}
            />
          </div>
        ))}
      </div>

      {hasMore && (
        <div className="p-6 border-t border-slate-700 text-center">
          <Button
            onClick={onLoadMore}
            variant="secondary"
            loading={loading}
            testId="load-more-transactions"
          >
            Load More Transactions
          </Button>
        </div>
      )}

      {loading && transactions.length > 0 && (
        <div className="p-4 border-t border-slate-700 flex items-center justify-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-400"></div>
          <span className="ml-3 text-slate-300">Loading more transactions...</span>
        </div>
      )}
    </div>
  )
}