import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import TransactionFilters from '../components/TransactionHistory/TransactionFilters'
import TransactionList from '../components/TransactionHistory/TransactionList'
import ErrorMessage from '../components/UI/ErrorMessage'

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
  transferId?: string
}

interface User {
  id: string
  username: string
  email: string
  fullName: string
}

const PAGE_SIZE = 20

export default function TransactionHistory() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedAccount, setSelectedAccount] = useState('')
  const [selectedType, setSelectedType] = useState('')
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetchAccounts()
  }, [])

  useEffect(() => {
    setTransactions([])
    setOffset(0)
    setHasMore(true)
    fetchTransactions(0, true)
  }, [selectedAccount, selectedType])

  const fetchAccounts = async () => {
    try {
      const [userResponse, accountsResponse] = await Promise.all([
        axios.get('/api/auth/me', { withCredentials: true }),
        axios.get('/api/accounts', { withCredentials: true })
      ])

      const user = userResponse.data.user
      const accounts = accountsResponse.data.accounts || []

      setCurrentUser(user)
      setAccounts(accounts)
    } catch (err: any) {
      if (err.response?.status === 401) {
        navigate('/login')
      } else {
        setError('Failed to load accounts')
      }
    }
  }

  const fetchTransactions = async (currentOffset: number = offset, reset: boolean = false) => {
    if (reset) {
      setLoading(true)
    } else {
      setLoadingMore(true)
    }
    setError(null)

    try {
      if (!selectedAccount && accounts.length > 0) {
        setTransactions([])
        setHasMore(false)
        return
      }

      if (!selectedAccount) {
        return
      }

      const params = new URLSearchParams({
        accountId: selectedAccount,
        limit: PAGE_SIZE.toString(),
        offset: currentOffset.toString()
      })

      const response = await axios.get(`/api/transactions?${params}`, { withCredentials: true })
      const newTransactions = response.data.transactions || []

      const filteredTransactions = selectedType
        ? newTransactions.filter((t: Transaction) => t.type === selectedType)
        : newTransactions

      if (reset) {
        setTransactions(filteredTransactions)
      } else {
        setTransactions(prev => [...prev, ...filteredTransactions])
      }

      setHasMore(newTransactions.length === PAGE_SIZE)
      setOffset(currentOffset + PAGE_SIZE)

    } catch (err: any) {
      if (err.response?.status === 401) {
        navigate('/login')
      } else {
        setError(err.response?.data?.error || 'Failed to load transactions')
      }
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      fetchTransactions()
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

  return (
    <div className="min-h-screen bg-slate-900">
      <nav className="bg-slate-800 shadow-lg border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-8">
              <h1 className="text-xl font-bold text-slate-100">SimpleBanking</h1>
              <nav className="hidden md:flex space-x-8">
                <Link
                  to="/dashboard"
                  className="text-slate-300 hover:text-slate-100 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Dashboard
                </Link>
                <span className="text-emerald-400 px-3 py-2 rounded-md text-sm font-medium">
                  Transaction History
                </span>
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
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-100">Transaction History</h2>
          <p className="mt-2 text-slate-400">
            View and filter your transaction history across all accounts
          </p>
        </div>

        <ErrorMessage
          message={error}
          testId="transaction-history-error"
          onDismiss={() => setError(null)}
        />

        <div className="space-y-6">
          <TransactionFilters
            accounts={accounts}
            selectedAccount={selectedAccount}
            onAccountChange={setSelectedAccount}
            selectedType={selectedType}
            onTypeChange={setSelectedType}
            testId="transaction-filters"
          />

          {selectedAccount ? (
            <TransactionList
              transactions={transactions}
              loading={loading || loadingMore}
              hasMore={hasMore}
              onLoadMore={handleLoadMore}
              userAccounts={accounts}
              testId="transaction-list"
            />
          ) : (
            <div className="bg-slate-800 rounded-lg shadow-sm border border-slate-700 p-8 text-center">
              <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-slate-200 mb-2">Select an Account</h3>
              <p className="text-slate-400">
                Choose an account from the filters above to view its transaction history.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}