import { useState } from 'react'

const emptyFields = { category: '', amount: '', date: '', comment: '' }
const fields = [
  { name: 'category', label: 'Категория', type: 'text', required: true },
  { name: 'amount', label: 'Сумма, ₸', type: 'number', required: true },
  { name: 'date', label: 'Дата', type: 'date', required: true },
  { name: 'comment', label: 'Комментарий (необязательно)', type: 'text' },
]

export default function SpendForm({ onAdd }) {
  const [values, setValues] = useState(emptyFields)
  const [errors, setErrors] = useState({})
  const [saveError, setSaveError] = useState('')

  function handleChange(e) {
    const { name, value } = e.target
    setValues((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => ({ ...previous, [name]: '' }))
    setSaveError('')
  }

  function handleSubmit(e) {
    e.preventDefault()

    const category = values.category.trim()
    const amount = Number(values.amount)
    const nextErrors = {}

    if (!category) nextErrors.category = 'Введите категорию'
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      nextErrors.amount = 'Введите целую сумму больше 0 ₸'
    }
    if (!values.date) nextErrors.date = 'Выберите дату'

    setErrors(nextErrors)
    const firstInvalidField = Object.keys(nextErrors)[0]
    if (firstInvalidField) {
      e.currentTarget.elements.namedItem(firstInvalidField).focus()
      return
    }

    try {
      onAdd({ category, amount, date: values.date, comment: values.comment.trim() })
    } catch {
      setSaveError('Не удалось сохранить трату')
      return
    }

    setValues(emptyFields)
    setSaveError('')
  }

  return (
    <section className="mb-6 rounded-lg border border-outline-variant bg-surface-container p-4 shadow-level-1 sm:p-6">
      <h2 className="mb-4 text-headline font-bold" id="spend-form-title">Добавить трату</h2>
      <form className="grid gap-4" aria-labelledby="spend-form-title" noValidate onSubmit={handleSubmit}>
        {fields.map(({ name, label, type, required }) => {
          const id = `spend-${name}`

          return (
            <div className="grid gap-2" key={name}>
              <label className="text-label font-semibold" htmlFor={id}>{label}</label>
              <input
                className="min-h-12 w-full min-w-0 rounded-lg border border-on-surface-variant px-4 text-body focus-visible:outline-2 focus-visible:outline-primary"
                id={id}
                name={name}
                type={type}
                required={required}
                value={values[name]}
                onChange={handleChange}
                aria-invalid={Boolean(errors[name])}
                aria-describedby={errors[name] ? `${id}-error` : undefined}
              />
              {errors[name] && <p className="text-label text-primary" id={`${id}-error`}>{errors[name]}</p>}
            </div>
          )
        })}
        {saveError && <p className="text-label text-primary" role="alert">{saveError}</p>}
        <button type="submit" className="min-h-12 rounded-lg bg-primary px-4 text-label font-semibold text-surface-container sm:justify-self-start">
          Добавить
        </button>
      </form>
    </section>
  )
}
