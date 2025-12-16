import { formatCurrency } from '../../utils/formatters'
import { ACCOUNT_TYPE_LABELS } from '../../utils/constants'

interface Account {
  id: string
  accountNumber: string
  accountType: string
  balance: number
  status: string
}

interface AccountSelectorProps {
  accounts: Account[]
  value: string
  onChange: (accountId: string) => void
  label: string
  placeholder?: string
  filter?: (account: Account) => boolean
  required?: boolean
  testId?: string
  disabled?: boolean
}

export default function AccountSelector({
  accounts,
  value,
  onChange,
  label,
  placeholder = 'Select account',
  filter,
  required = false,
  testId,
  disabled = false
}: AccountSelectorProps) {
  const filteredAccounts = filter ? accounts.filter(filter) : accounts

  return (
    <div className="mb-4">
      <label className="block text-slate-300 text-sm font-bold mb-2">
        {label}
        {required && <span className="text-rose-400 ml-1">*</span>}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-800 disabled:cursor-not-allowed"
        required={required}
        disabled={disabled}
        data-testid={testId}
      >
        <option value="">{placeholder}</option>
        {filteredAccounts.map(account => (
          <option key={account.id} value={account.id}>
            {account.accountNumber} - {ACCOUNT_TYPE_LABELS[account.accountType]} ({formatCurrency(account.balance)})
            {account.status !== 'active' && ` - ${account.status.toUpperCase()}`}
          </option>
        ))}
      </select>
      {filteredAccounts.length === 0 && accounts.length > 0 && (
        <p className="text-sm text-slate-400 mt-1">No accounts available for this operation</p>
      )}
    </div>
  )
}