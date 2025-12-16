import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import { formatCurrency } from '../utils/formatters'
import { ACCOUNT_STATUS_LABELS, ACCOUNT_TYPE_LABELS } from '../utils/constants'
import Button from '../components/UI/Button'
import ErrorMessage from '../components/UI/ErrorMessage'
import TransferModal from '../components/Forms/TransferModal'
import DepositModal from '../components/Forms/DepositModal'
import WithdrawalModal from '../components/Forms/WithdrawalModal'

interface Account {
  id: string
  accountNumber: string
  accountType: string
  balance: number
  status: string
}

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
}

interface User {
  id: string
  username: string
  email: string
  fullName: string
}

export default function Dashboard() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([])
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [transferModalOpen, setTransferModalOpen] = useState(false)
  const [depositModalOpen, setDepositModalOpen] = useState(false)
  const [withdrawalModalOpen, setWithdrawalModalOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    setError(null)

    try {
      const [userResponse, accountsResponse] = await Promise.all([
        axios.get('/api/auth/me', { withCredentials: true }),
        axios.get('/api/accounts', { withCredentials: true })
      ])

      const user = userResponse.data.user
      const accounts = accountsResponse.data.accounts || []

      setCurrentUser(user)
      setAccounts(accounts)

      if (accounts.length > 0) {
        try {
          const transactionsResponse = await axios.get(
            `/api/transactions?limit=5`,
            { withCredentials: true }
          )
          setRecentTransactions(transactionsResponse.data.transactions || [])
        } catch (err) {
          console.warn('Failed to load recent transactions:', err)
        }
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        navigate('/login')
      } else {
        setError('Failed to load dashboard data')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await axios.post('/api/auth/logout', {}, { withCredentials: true })
      navigate('/login')
    } catch (err) {
      navigate('/login')
    }
  }

  const getTotalBalance = () => {
    return accounts.reduce((total, account) => total + account.balance, 0)
  }

  const getTransferDescription = (transaction: Transaction) => {
    if (transaction.type !== 'transfer') {
      return transaction.description || ''
    }

    const relatedAccount = accounts.find(acc => acc.id === transaction.relatedAccountId)
    const isOutgoing = transaction.amount < 0

    if (relatedAccount) {
      const direction = isOutgoing ? 'to' : 'from'
      return `Transfer ${direction} ${relatedAccount.accountNumber} (${relatedAccount.accountType})`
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
          <div className="w-6 h-6 bg-emerald-900/30 rounded-full flex items-center justify-center">
            <svg className="w-3 h-3 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
        )
      case 'withdrawal':
        return (
          <div className="w-6 h-6 bg-rose-900/30 rounded-full flex items-center justify-center">
            <svg className="w-3 h-3 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </div>
        )
      default:
        return (
          <div className="w-6 h-6 bg-violet-900/30 rounded-full flex items-center justify-center">
            <svg className="w-3 h-3 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
            </svg>
          </div>
        )
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="flex items-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-400"></div>
          <span className="ml-3 text-slate-300">Loading your dashboard...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900">
      <nav className="bg-slate-800 shadow-lg border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-8">
              <h1 className="text-xl font-bold text-slate-100">SimpleBanking</h1>
              <nav className="hidden md:flex space-x-8">
                <span className="text-emerald-400 px-3 py-2 rounded-md text-sm font-medium">
                  Dashboard
                </span>
                <Link
                  to="/dashboard/transactions"
                  className="text-slate-300 hover:text-slate-100 px-3 py-2 rounded-md text-sm font-medium"
                  data-testid="transaction-history-link"
                >
                  Transaction History
                </Link>
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              {currentUser && (
                <span className="text-slate-300 text-sm">
                  Welcome, <span className="font-medium text-slate-100">{currentUser.fullName}</span>
                </span>
              )}
              <button
                onClick={handleLogout}
                className="bg-slate-600 text-slate-100 px-4 py-2 rounded hover:bg-slate-500 transition-colors"
                data-testid="logout-button"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ErrorMessage
          message={error}
          testId="dashboard-error"
          onDismiss={() => setError(null)}
        />

        {/* Account Overview */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-2 text-slate-100">Account Overview</h2>
          <div className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-lg p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Total Balance</p>
                <p className="text-3xl font-bold">{formatCurrency(getTotalBalance())}</p>
                <p className="text-blue-100 text-sm mt-1">{accounts.length} active accounts</p>
              </div>
              <div className="w-16 h-16 bg-blue-400 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h3 className="text-xl font-bold mb-4 text-slate-100">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              onClick={() => setTransferModalOpen(true)}
              variant="transfer"
              className="p-6 h-auto flex flex-col items-center space-y-2"
              testId="transfer-button"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
              </svg>
              <span className="font-medium">Transfer Money</span>
              <span className="text-sm opacity-90">Between accounts</span>
            </Button>

            <Button
              onClick={() => setDepositModalOpen(true)}
              variant="deposit"
              className="p-6 h-auto flex flex-col items-center space-y-2"
              testId="deposit-button"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              <span className="font-medium">Make Deposit</span>
              <span className="text-sm opacity-90">Add money</span>
            </Button>

            <Button
              onClick={() => setWithdrawalModalOpen(true)}
              variant="withdraw"
              className="p-6 h-auto flex flex-col items-center space-y-2"
              testId="withdrawal-button"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
              <span className="font-medium">Make Withdrawal</span>
              <span className="text-sm opacity-90">Withdraw cash</span>
            </Button>
          </div>
        </div>

        {/* Account Cards */}
        <div className="mb-8">
          <h3 className="text-xl font-bold mb-4 text-slate-100">My Accounts</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {accounts.map(account => (
              <div
                key={account.id}
                className="bg-slate-800 p-6 rounded-lg shadow-sm border border-slate-700 hover:shadow-lg hover:border-slate-600 transition-all"
                data-testid={`account-card-${account.accountNumber}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="text-sm text-slate-400">{account.accountNumber}</div>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    account.status === 'active'
                      ? 'bg-emerald-900/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-900/20 text-rose-300 border border-rose-500/30'
                  }`}>
                    {ACCOUNT_STATUS_LABELS[account.status]}
                  </span>
                </div>

                <div className="mb-3">
                  <div className="text-lg font-semibold text-slate-300">
                    {ACCOUNT_TYPE_LABELS[account.accountType]}
                  </div>
                  <div className="text-2xl font-bold text-slate-100">
                    {formatCurrency(account.balance)}
                  </div>
                </div>

                <div className="flex items-center text-xs text-slate-400">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Active Account
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        {recentTransactions.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-slate-100">Recent Activity</h3>
              <Link
                to="/dashboard/transactions"
                className="text-emerald-400 hover:text-emerald-300 text-sm font-medium"
                data-testid="view-all-transactions"
              >
                View all transactions →
              </Link>
            </div>
            <div className="bg-slate-800 rounded-lg shadow-sm border border-slate-700">
              {recentTransactions.slice(0, 3).map((transaction, index) => (
                <div
                  key={transaction.id}
                  className={`flex items-center justify-between p-4 ${index < 2 ? 'border-b border-slate-700' : ''}`}
                  data-testid={`recent-transaction-${index}`}
                >
                  <div className="flex items-center space-x-3">
                    {getTransactionIcon(transaction.type)}
                    <div>
                      <p className="text-sm font-medium text-slate-100 capitalize">
                        {transaction.type}
                      </p>
                      <p className="text-xs text-slate-400">
                        {getTransferDescription(transaction)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-semibold ${
                      transaction.type === 'deposit' || (transaction.type === 'transfer' && transaction.amount >= 0)
                        ? 'text-emerald-400'
                        : 'text-rose-400'
                    }`}>
                      {transaction.type === 'deposit' || (transaction.type === 'transfer' && transaction.amount >= 0) ? '+' : '-'}
                      {formatCurrency(Math.abs(transaction.amount))}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <TransferModal
        isOpen={transferModalOpen}
        onClose={() => setTransferModalOpen(false)}
        accounts={accounts}
        onSuccess={fetchData}
      />

      <DepositModal
        isOpen={depositModalOpen}
        onClose={() => setDepositModalOpen(false)}
        accounts={accounts}
        onSuccess={fetchData}
      />

      <WithdrawalModal
        isOpen={withdrawalModalOpen}
        onClose={() => setWithdrawalModalOpen(false)}
        accounts={accounts}
        onSuccess={fetchData}
      />
    </div>
  )
}
