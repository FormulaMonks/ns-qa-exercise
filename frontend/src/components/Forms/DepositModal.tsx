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

interface DepositModalProps {
  isOpen: boolean
  onClose: () => void
  accounts: Account[]
  onSuccess: () => void
}

export default function DepositModal({ isOpen, onClose, accounts, onSuccess }: DepositModalProps) {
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
      await axios.post('/api/deposits', {
        accountId: selectedAccount,
        amount: parseFloat(amount),
        description: description.trim() || undefined
      }, { withCredentials: true })

      setMessage({ type: 'success', text: 'Deposit completed successfully' })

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
        text: err.response?.data?.error || 'Deposit failed. Please try again.'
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

  const availableAccounts = accounts.filter(account => account.status === 'active')

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Make Deposit"
      testId="deposit-modal"
    >
      <form onSubmit={handleSubmit}>
        <ErrorMessage
          message={message?.text || null}
          type={message?.type || 'error'}
          testId="deposit-message"
          onDismiss={() => setMessage(null)}
        />

        <AccountSelector
          accounts={availableAccounts}
          value={selectedAccount}
          onChange={setSelectedAccount}
          label="Deposit to Account"
          placeholder="Select account to deposit"
          required
          testId="deposit-account-select"
          disabled={loading}
        />

        <AmountInput
          value={amount}
          onChange={setAmount}
          label="Deposit Amount"
          min={10}
          max={10000}
          placeholder="0.00"
          required
          testId="deposit-amount-input"
          disabled={loading}
        />

        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Description (optional)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
            placeholder="What is this deposit for?"
            maxLength={255}
            disabled={loading}
            data-testid="deposit-description-input"
          />
        </div>

        <div className="flex gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            disabled={loading}
            testId="deposit-cancel-button"
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="success"
            loading={loading}
            testId="deposit-submit-button"
            className="flex-1"
          >
            Complete Deposit
          </Button>
        </div>
      </form>
    </Modal>
  )
}