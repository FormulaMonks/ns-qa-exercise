import { useState } from 'react'

interface Account {
  id: string
  accountNumber: string
  accountType: string
  balance: number
  status: string
}

interface ToAccountSelectorProps {
  value: string
  onChange: (value: string) => void
  userAccounts: Account[]
  fromAccountId?: string
  disabled?: boolean
  testId?: string
}

export default function ToAccountSelector({
  value,
  onChange,
  userAccounts,
  fromAccountId: _fromAccountId,
  disabled = false,
  testId
}: ToAccountSelectorProps) {
  const [mode, setMode] = useState<'own' | 'other'>('own')

  const availableOwnAccounts = userAccounts.filter(account =>
    account.status === 'active'
  )

  const handleModeChange = (newMode: 'own' | 'other') => {
    setMode(newMode)
    onChange('')
  }

  const handleOwnAccountSelect = (accountId: string) => {
    onChange(accountId)
  }

  const handleManualInput = (inputValue: string) => {
    onChange(inputValue)
  }

  return (
    <div className="mb-4">
      <label className="block text-slate-300 text-sm font-bold mb-2">
        To Account <span className="text-rose-400">*</span>
      </label>

      {/* Mode Selection - Radio Buttons */}
      <div className="mb-3">
        <div className="flex gap-6">
          <label className="flex items-center cursor-pointer">
            <input
              type="radio"
              name="transfer-mode"
              checked={mode === 'own'}
              onChange={() => handleModeChange('own')}
              disabled={disabled}
              className="mr-2 text-emerald-500 bg-slate-700 border-slate-600 focus:ring-emerald-400"
              data-testid={`${testId}-mode-own`}
            />
            <span className="text-sm text-slate-300">My accounts</span>
          </label>
          <label className="flex items-center cursor-pointer">
            <input
              type="radio"
              name="transfer-mode"
              checked={mode === 'other'}
              onChange={() => handleModeChange('other')}
              disabled={disabled}
              className="mr-2 text-emerald-500 bg-slate-700 border-slate-600 focus:ring-emerald-400"
              data-testid={`${testId}-mode-other`}
            />
            <span className="text-sm text-slate-300">Other account</span>
          </label>
        </div>
      </div>

      {/* Conditional Input Based on Mode */}
      {mode === 'own' ? (
        <>
          {availableOwnAccounts.length === 0 ? (
            <div className="p-3 bg-amber-900/20 border border-amber-500/30 rounded-lg">
              <p className="text-sm text-amber-300">
                No accounts available for transfer.
              </p>
            </div>
          ) : (
            <select
              value={value}
              onChange={(e) => handleOwnAccountSelect(e.target.value)}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-800 disabled:cursor-not-allowed"
              required
              disabled={disabled}
              data-testid={`${testId}-own-account-select`}
            >
              <option value="">Select one of your accounts</option>
              {availableOwnAccounts.map(account => (
                <option key={account.id} value={account.id}>
                  {account.accountNumber} - {account.accountType.charAt(0).toUpperCase() + account.accountType.slice(1)} (${account.balance.toFixed(2)})
                </option>
              ))}
            </select>
          )}
        </>
      ) : (
        <div>
          <input
            type="text"
            value={value}
            onChange={(e) => handleManualInput(e.target.value)}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-800 disabled:cursor-not-allowed"
            placeholder="Account number (e.g. 001-000002) or account ID"
            required
            disabled={disabled}
            data-testid={`${testId}-manual-input`}
          />
          <p className="text-sm text-slate-400 mt-1">
            You can enter account numbers or account IDs
          </p>
        </div>
      )}
    </div>
  )
}