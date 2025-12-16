import { ACCOUNT_TYPE_LABELS } from '../../utils/constants'
import { formatCurrency } from '../../utils/formatters'

interface Account {
  id: string
  accountNumber: string
  accountType: string
  balance: number
  status: string
}

interface TransactionFiltersProps {
  accounts: Account[]
  selectedAccount: string
  onAccountChange: (accountId: string) => void
  selectedType: string
  onTypeChange: (type: string) => void
  testId?: string
}

const TRANSACTION_TYPES = [
  { value: '', label: 'All Types' },
  { value: 'deposit', label: 'Deposits' },
  { value: 'withdrawal', label: 'Withdrawals' },
  { value: 'transfer', label: 'Transfers' }
]

export default function TransactionFilters({
  accounts,
  selectedAccount,
  onAccountChange,
  selectedType,
  onTypeChange,
  testId
}: TransactionFiltersProps) {
  return (
    <div className="bg-slate-800 p-6 rounded-lg shadow-sm border border-slate-700" data-testid={testId}>
      <h3 className="text-lg font-medium text-slate-100 mb-4">Filter Transactions</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Account
          </label>
          <select
            value={selectedAccount}
            onChange={(e) => onAccountChange(e.target.value)}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
            data-testid={`${testId}-account-select`}
          >
            <option value="">All Accounts</option>
            {accounts.map(account => (
              <option key={account.id} value={account.id}>
                {account.accountNumber} - {ACCOUNT_TYPE_LABELS[account.accountType]} ({formatCurrency(account.balance)})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Transaction Type
          </label>
          <select
            value={selectedType}
            onChange={(e) => onTypeChange(e.target.value)}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
            data-testid={`${testId}-type-select`}
          >
            {TRANSACTION_TYPES.map(type => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {(selectedAccount || selectedType) && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-slate-400">
            Filtering active
          </p>
          <button
            onClick={() => {
              onAccountChange('')
              onTypeChange('')
            }}
            className="text-sm text-emerald-400 hover:text-emerald-300 focus:outline-none"
            data-testid={`${testId}-clear-filters`}
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  )
}