import { useState } from 'react'
import { categories, formatLocalDate, validDate } from '../expenses.js'
import { Button } from './ui/button.jsx'
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from './ui/dialog.jsx'
import { Input } from './ui/input.jsx'
import { Label } from './ui/label.jsx'

const fields = [
  { name: 'amount', label: 'Сумма, ₸' },
  { name: 'category', label: 'Категория' },
  { name: 'date', label: 'Дата' },
  { name: 'comment', label: 'Комментарий (необязательно)' },
]

const fieldClass = 'min-h-11 w-full min-w-0 rounded-lg border border-on-surface-variant bg-surface-container px-3 text-body focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 aria-invalid:border-primary'
const buttonClass = 'min-h-11 min-w-11 px-4 focus-visible:ring-primary'

function readAmount(text) {
  if (!/^-?(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)$/.test(text)) return NaN
  return Number(text.replace(/[ \u00a0\u202f]/g, ''))
}

function getErrors(values, today) {
  const errors = {}
  const amountText = values.amount.trim()
  const amount = readAmount(amountText)

  if (amountText === '') errors.amount = 'Введите сумму'
  else if (Number.isNaN(amount)) errors.amount = 'Введите сумму в целых тенге, например 5 000'
  else if (amount <= 0) errors.amount = 'Сумма должна быть больше 0 ₸'
  else if (amount > 10_000_000) errors.amount = 'Сумма должна быть не больше 10 000 000 ₸'

  if (!categories.includes(values.category)) errors.category = 'Выберите категорию'
  if (!validDate(values.date)) errors.date = 'Выберите корректную дату'
  else if (values.date > today) errors.date = 'Дата не может быть в будущем'
  if (values.comment.trim().length > 200) {
    errors.comment = 'Комментарий должен быть не длиннее 200 символов'
  }

  return errors
}

export default function SpendForm({ now, onAdd, canSave, triggerRef }) {
  const [open, setOpen] = useState(false)
  const [values, setValues] = useState({ amount: '', category: categories[0], date: null, comment: '' })
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const today = formatLocalDate(now)
  const formValues = { ...values, date: values.date ?? today }
  const errors = submitted ? getErrors(formValues, today) : {}

  function handleChange(event) {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
    setSaveError('')
  }

  function handleOpenChange(nextOpen) {
    if (saving) return
    setOpen(nextOpen)
    setSubmitted(false)
    setSaveError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (saving) return
    setSubmitted(true)
    setSaveError('')

    const nextErrors = getErrors(formValues, today)
    const firstInvalidField = fields.find(({ name }) => nextErrors[name])
    if (firstInvalidField) {
      event.currentTarget.elements.namedItem(firstInvalidField.name).focus()
      return
    }

    setSaving(true)
    const error = await onAdd({
      amount: readAmount(values.amount.trim()),
      category: values.category,
      date: formValues.date,
      comment: values.comment.trim(),
    })
    setSaving(false)
    if (error) {
      setSaveError(error)
      return
    }

    setValues({ ...formValues, amount: '', comment: '' })
    handleOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          ref={triggerRef}
          type="button"
          className={`${buttonClass} justify-self-start font-semibold hover:bg-primary-hover active:bg-primary-pressed`}
          disabled={!canSave}
        >
          Добавить трату
        </Button>
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-xl bg-surface-container font-ui text-on-surface shadow-level-1"
      >
        <DialogTitle className="font-ui text-headline font-bold leading-tight">Добавить трату</DialogTitle>
        <form className="grid gap-4" noValidate onSubmit={handleSubmit}>
          {fields.map(({ name, label }) => {
            const id = `spend-${name}`
            const error = errors[name]
            const fieldProps = {
              id,
              name,
              value: formValues[name],
              onChange: handleChange,
              disabled: saving,
              className: fieldClass,
              'aria-invalid': Boolean(error),
              'aria-describedby': error ? `${id}-error` : undefined,
            }

            return (
              <div className="grid min-w-0 gap-2" key={name}>
                <Label htmlFor={id} className="text-label font-semibold">{label}</Label>
                {name === 'category' ? (
                  <select {...fieldProps} required>
                    {categories.map((category) => <option key={category}>{category}</option>)}
                  </select>
                ) : name === 'comment' ? (
                  <textarea {...fieldProps} rows={2} className={`${fieldClass} resize-y py-2`} />
                ) : (
                  <Input
                    {...fieldProps}
                    type={name === 'date' ? 'date' : 'text'}
                    inputMode={name === 'amount' ? 'numeric' : undefined}
                    max={name === 'date' ? today : undefined}
                    required
                  />
                )}
                {error && <p className="text-label text-primary" id={`${id}-error`}>{error}</p>}
              </div>
            )
          })}
          {saveError && <p className="text-label text-primary" role="alert">{saveError}</p>}
          <div className="flex flex-wrap justify-end gap-2">
            <DialogClose asChild>
              <Button type="button" variant="outline" className={buttonClass} disabled={saving}>Отмена</Button>
            </DialogClose>
            <Button type="submit" disabled={saving} className={`${buttonClass} hover:bg-primary-hover active:bg-primary-pressed`}>
              Добавить
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
