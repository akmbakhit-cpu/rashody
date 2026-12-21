import { useId, useRef, useState } from 'react'
import amountFormatter from '../amountFormatter.js'
import { readAmount } from '../expenses.js'
import BudgetAmounts from './BudgetAmounts.jsx'
import { Button } from './ui/button.jsx'
import { Input } from './ui/input.jsx'
import { Label } from './ui/label.jsx'

export default function CategoryBudget({ category, limit, spent, onSave }) {
  const id = useId()
  const inputRef = useRef(null)
  const [draft, setDraft] = useState(null)
  const [fieldError, setFieldError] = useState('')
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)
  const value = draft ?? (typeof limit === 'number' ? amountFormatter.format(limit).replace(/\s/g, ' ') : '')

  async function handleSubmit(event) {
    event.preventDefault()
    if (limit === null || saving) return

    setStatus('')
    setFieldError('')
    const amount = readAmount(value.trim())
    if (Number.isNaN(amount) || !Number.isSafeInteger(amount) || amount <= 0) {
      setFieldError('Введите положительный целый лимит, например 15 000.')
      inputRef.current.focus()
      return
    }

    setSaving(true)
    const result = await onSave(category, amount)
    setSaving(false)
    if (result.fieldError) {
      setFieldError(result.fieldError)
      inputRef.current?.focus()
    } else if (result.error) {
      setStatus(result.error)
    } else {
      setDraft(null)
      setStatus(`Лимит «${category}» сохранён.`)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-labelledby={`${id}-title`} className="min-w-0 rounded-md border border-outline-variant p-4">
      <h3 id={`${id}-title`} className="mb-2 text-title font-bold">{category}</h3>
      <BudgetAmounts limit={limit} spent={spent} limitLabel="Лимит" missingLimit="Лимит не задан" />
      <Label htmlFor={id} className="mt-4 mb-2 text-expense-detail">Лимит, ₸</Label>
      <Input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="numeric"
        required
        placeholder="15 000"
        value={value}
        disabled={limit === null}
        readOnly={saving}
        aria-invalid={fieldError ? true : undefined}
        aria-describedby={`${id}-error`}
        onChange={(event) => {
          setDraft(event.target.value)
          setFieldError('')
          setStatus('')
        }}
        className="min-h-11 border-on-surface-variant px-3 text-body placeholder:text-expense-secondary focus-visible:ring-primary aria-invalid:border-primary"
      />
      <p id={`${id}-error`} aria-live="polite" className="text-expense-detail text-primary">{fieldError}</p>
      <Button
        type="submit"
        disabled={limit === null}
        aria-disabled={saving || undefined}
        className="mt-2 min-h-11 min-w-11 px-4 font-semibold hover:bg-primary-hover focus-visible:ring-primary"
      >
        Сохранить
      </Button>
      <p role="status" className="text-expense-detail text-primary">{limit !== null && status}</p>
    </form>
  )
}
