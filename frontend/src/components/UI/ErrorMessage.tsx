interface ErrorMessageProps {
  message: string | null
  type?: 'error' | 'success' | 'warning' | 'info'
  testId?: string
  onDismiss?: () => void
}

export default function ErrorMessage({ message, type = 'error', testId, onDismiss }: ErrorMessageProps) {
  if (!message) return null

  const typeClasses = {
    error: 'bg-rose-900/20 text-rose-300 border-rose-500/30',
    success: 'bg-emerald-900/20 text-emerald-300 border-emerald-500/30',
    warning: 'bg-amber-900/20 text-amber-300 border-amber-500/30',
    info: 'bg-sky-900/20 text-sky-300 border-sky-500/30'
  }

  const iconPaths = {
    error: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z',
    success: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
    warning: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z',
    info: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
  }

  return (
    <div
      className={`flex items-center p-4 mb-4 border rounded-lg ${typeClasses[type]}`}
      data-testid={testId}
    >
      <svg className="w-5 h-5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={iconPaths[type]} />
      </svg>
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="ml-3 text-current hover:opacity-75 focus:outline-none"
          data-testid={`${testId}-dismiss`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  )
}