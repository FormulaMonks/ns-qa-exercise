import { useState } from 'react'
import axios from 'axios'
import Modal from '../UI/Modal'
import Button from '../UI/Button'
import ErrorMessage from '../UI/ErrorMessage'
import AccountSelector from './AccountSelector'
import AmountInput from './AmountInput'

interface Account {
  id: string
  accountNumber: string
  accountType: string
  balance: number
  status: string
}

interface WithdrawalModalProps {
  isOpen: boolean
  onClose: () => void
  accounts: Account[]
  onSuccess: () => void
}

export default function WithdrawalModal({ isOpen, onClose, accounts, onSuccess }: WithdrawalModalProps) {
  const [selectedAccount, setSelectedAccount] = useState('')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    setLoading(true)

    try {
      await axios.post('/api/withdrawals', {
        accountId: selectedAccount,
        amount: parseFloat(amount),
        description: description.trim() || undefined
      }, { withCredentials: true })

      setMessage({ type: 'success', text: 'Withdrawal completed successfully' })

      setSelectedAccount('')
      setAmount('')
      setDescription('')

      onSuccess()

      setTimeout(() => {
        onClose()
        setMessage(null)
      }, 1500)

    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.response?.data?.error || 'Withdrawal failed. Please try again.'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading) {
      setSelectedAccount('')
      setAmount('')
      setDescription('')
      setMessage(null)
      onClose()
    }
  }

  const availableAccounts = accounts.filter(account =>
    account.status === 'active' && account.accountType === 'checking'
  )

  const selectedAccountData = accounts.find(acc => acc.id === selectedAccount)
  const maxWithdrawal = selectedAccountData ? Math.min(selectedAccountData.balance, 2000) : 2000

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Make Withdrawal"
      testId="withdrawal-modal"
    >
      <form onSubmit={handleSubmit}>
        <ErrorMessage
          message={message?.text || null}
          type={message?.type || 'error'}
          testId="withdrawal-message"
          onDismiss={() => setMessage(null)}
        />

        {availableAccounts.length === 0 && (
          <ErrorMessage
            message="No checking accounts available for withdrawal. Withdrawals are only permitted from checking accounts."
            type="warning"
            testId="no-accounts-warning"
          />
        )}

        <AccountSelector
          accounts={availableAccounts}
          value={selectedAccount}
          onChange={setSelectedAccount}
          label="Withdraw from Account"
          placeholder="Select checking account"
          required
          testId="withdrawal-account-select"
          disabled={loading || availableAccounts.length === 0}
        />

        <AmountInput
          value={amount}
          onChange={setAmount}
          label="Withdrawal Amount"
          min={20}
          max={maxWithdrawal}
          placeholder="0.00"
          required
          testId="withdrawal-amount-input"
          disabled={loading || !selectedAccount}
        />

        {selectedAccountData && (
          <div className="mb-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              Available balance: <span className="font-semibold">${selectedAccountData.balance.toFixed(2)}</span>
            </p>
            <p className="text-sm text-gray-600">
              Maximum withdrawal: <span className="font-semibold">${maxWithdrawal.toFixed(2)}</span>
            </p>
          </div>
        )}

        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Description (optional)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
            placeholder="What is this withdrawal for?"
            maxLength={255}
            disabled={loading}
            data-testid="withdrawal-description-input"
          />
        </div>

        <div className="flex gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            disabled={loading}
            testId="withdrawal-cancel-button"
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="danger"
            loading={loading}
            testId="withdrawal-submit-button"
            className="flex-1"
          >
            Complete Withdrawal
          </Button>
        </div>
      </form>
    </Modal>
  )
}