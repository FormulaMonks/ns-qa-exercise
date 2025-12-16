import { useState } from 'react'
import axios from 'axios'
import Modal from '../UI/Modal'
import Button from '../UI/Button'
import ErrorMessage from '../UI/ErrorMessage'
import AccountSelector from './AccountSelector'
import ToAccountSelector from './ToAccountSelector'
import AmountInput from './AmountInput'

interface Account {
  id: string
  accountNumber: string
  accountType: string
  balance: number
  status: string
}

interface TransferModalProps {
  isOpen: boolean
  onClose: () => void
  accounts: Account[]
  onSuccess: () => void
}

export default function TransferModal({ isOpen, onClose, accounts, onSuccess }: TransferModalProps) {
  const [fromAccount, setFromAccount] = useState('')
  const [toAccount, setToAccount] = useState('')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    setLoading(true)

    try {
      await axios.post('/api/transfers', {
        fromAccountId: fromAccount,
        toAccountId: toAccount,
        amount: parseFloat(amount),
        description: description.trim() || undefined
      }, { withCredentials: true })

      setMessage({ type: 'success', text: 'Transfer completed successfully' })

      setFromAccount('')
      setToAccount('')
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
        text: err.response?.data?.error || 'Transfer failed. Please try again.'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading) {
      setFromAccount('')
      setToAccount('')
      setAmount('')
      setDescription('')
      setMessage(null)
      onClose()
    }
  }

  const availableFromAccounts = accounts.filter(account =>
    account.status === 'active' && account.accountType !== 'credit'
  )

  const selectedFromAccount = accounts.find(acc => acc.id === fromAccount)
  const maxTransfer = 5000

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Transfer Money"
      testId="transfer-modal"
    >
      <form onSubmit={handleSubmit}>
        <ErrorMessage
          message={message?.text || null}
          type={message?.type || 'error'}
          testId="error-message"
          onDismiss={() => setMessage(null)}
        />

        {availableFromAccounts.length === 0 && (
          <ErrorMessage
            message="No accounts available for transfers. Transfers can only be sent from checking and savings accounts."
            type="warning"
            testId="no-from-accounts-warning"
          />
        )}

        <AccountSelector
          accounts={availableFromAccounts}
          value={fromAccount}
          onChange={setFromAccount}
          label="From Account"
          placeholder="Select source account"
          required
          testId="transfer-from-account-select"
          disabled={loading || availableFromAccounts.length === 0}
        />

        <ToAccountSelector
          value={toAccount}
          onChange={setToAccount}
          userAccounts={accounts}
          fromAccountId={fromAccount}
          disabled={loading}
          testId="transfer-to-account"
        />

        <AmountInput
          value={amount}
          onChange={setAmount}
          label="Transfer Amount"
          min={1}
          max={maxTransfer}
          placeholder="0.00"
          required
          testId="transfer-amount-input"
          disabled={loading || !fromAccount}
        />

        {selectedFromAccount && (
          <div className="mb-4 p-3 bg-slate-700 rounded-lg">
            <p className="text-sm text-slate-300">
              Available balance: <span className="font-semibold text-slate-100">${selectedFromAccount.balance.toFixed(2)}</span>
            </p>
            <p className="text-sm text-slate-300">
              Maximum transfer: <span className="font-semibold text-slate-100">${maxTransfer.toFixed(2)}</span>
            </p>
          </div>
        )}

        <div className="mb-6">
          <label className="block text-slate-300 text-sm font-bold mb-2">
            Description (optional)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-800 disabled:cursor-not-allowed"
            placeholder="What is this transfer for?"
            maxLength={255}
            disabled={loading}
            data-testid="transfer-description-input"
          />
        </div>

        <div className="flex gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            disabled={loading}
            testId="transfer-cancel-button"
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={loading}
            testId="transfer-submit-button"
            className="flex-1"
          >
            Complete Transfer
          </Button>
        </div>
      </form>
    </Modal>
  )
}