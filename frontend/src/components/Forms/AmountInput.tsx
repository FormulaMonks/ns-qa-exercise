import { useState } from 'react'

interface AmountInputProps {
  value: string
  onChange: (value: string) => void
  label: string
  min?: number
  max?: number
  placeholder?: string
  required?: boolean
  testId?: string
  disabled?: boolean
}

export default function AmountInput({
  value,
  onChange,
  label,
  min,
  max,
  placeholder = '0.00',
  required = false,
  testId,
  disabled = false
}: AmountInputProps) {
  const [error, setError] = useState<string | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value

    if (newValue === '') {
      onChange('')
      setError(null)
      return
    }

    const decimalRegex = /^\d*\.?\d{0,2}$/
    if (!decimalRegex.test(newValue)) {
      return
    }

    const numValue = parseFloat(newValue)

    if (min !== undefined && numValue < min) {
      setError(`Amount must be at least $${min.toFixed(2)}`)
    } else {
      setError(null)
    }

    onChange(newValue)
  }

  return (
    <div className="mb-4">
      <label className="block text-slate-300 text-sm font-bold mb-2">
        {label}
        {required && <span className="text-rose-400 ml-1">*</span>}
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <span className="text-slate-400 sm:text-sm">$</span>
        </div>
        <input
          type="number"
          step="0.01"
          value={value}
          onChange={handleChange}
          className={`w-full pl-8 pr-3 py-2 bg-slate-700 border rounded text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 disabled:bg-slate-800 disabled:cursor-not-allowed ${
            error ? 'border-rose-400' : 'border-slate-600'
          }`}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          min={min}
          max={max}
          data-testid={testId}
        />
      </div>
      {error && (
        <p className="text-rose-400 text-xs mt-1" data-testid={`${testId}-error`}>
          {error}
        </p>
      )}
      {(min !== undefined || max !== undefined) && !error && (
        <p className="text-slate-400 text-xs mt-1">
          {min !== undefined && max !== undefined
            ? `Amount must be between $${min.toFixed(2)} and $${max.toFixed(2)}`
            : min !== undefined
            ? `Minimum amount: $${min.toFixed(2)}`
            : `Maximum amount: $${max?.toFixed(2)}`
          }
        </p>
      )}
    </div>
  )
}