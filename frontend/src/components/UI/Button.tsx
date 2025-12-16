interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'transfer' | 'deposit' | 'withdraw'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  children: React.ReactNode
  testId?: string
}

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  children,
  testId,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const baseClasses = 'font-medium rounded focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed'

  const variantClasses = {
    primary: 'bg-emerald-600 text-white hover:bg-emerald-500 focus:ring-emerald-400',
    secondary: 'bg-slate-700 text-slate-100 hover:bg-slate-600 focus:ring-slate-400',
    danger: 'bg-rose-500 text-white hover:bg-rose-400 focus:ring-rose-300',
    success: 'bg-emerald-500 text-white hover:bg-emerald-400 focus:ring-emerald-300',
    transfer: 'bg-violet-600 text-white hover:bg-violet-500 focus:ring-violet-400',
    deposit: 'bg-emerald-600 text-white hover:bg-emerald-500 focus:ring-emerald-400',
    withdraw: 'bg-rose-600 text-white hover:bg-rose-500 focus:ring-rose-400'
  }

  const sizeClasses = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  }

  return (
    <button
      {...props}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      disabled={disabled || loading}
      data-testid={testId}
    >
      {loading ? (
        <div className="flex items-center justify-center">
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          Loading...
        </div>
      ) : (
        children
      )}
    </button>
  )
}