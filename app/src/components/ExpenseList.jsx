import { useId, useRef, useState } from 'react'
import { categories, formatAmount } from '../expenses.js'
import DeleteExpenseDialog from './DeleteExpenseDialog.jsx'
import SpendCard from './SpendCard.jsx'
import { Card } from './ui/card.jsx'

const monthFormatter = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' })

function getMonthTotals(savedExpenses, now) {
  const month = `${String(now.getFullYear()).padStart(4, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const totals = new Map(categories.map((category) => [category, 0]))
  let total = 0

  for (const { expense } of savedExpenses) {
    if (!expense.date.startsWith(month)) continue

    total += expense.amount
    totals.set(expense.category, totals.get(expense.category) + expense.amount)
  }

  return { total, totals }
}

export default function ExpenseList({ savedExpenses, now, onDelete, addButtonRef }) {
  const [selectedKey, setSelectedKey] = useState(null)
  const returnFocusRef = useRef(null)
  const listId = useId()
  const { total, totals } = getMonthTotals(savedExpenses ?? [], now)

  function deleteButtonId(key) {
    return `${listId}-delete-${key}`
  }

  function selectExpense(key, button) {
    returnFocusRef.current = button
    setSelectedKey(key)
  }

  async function confirmDelete() {
    const index = savedExpenses.findIndex(({ key }) => key === selectedKey)
    const neighbor = savedExpenses[index + 1] ?? savedExpenses[index - 1]
    const error = await onDelete(selectedKey)
    if (error) return error

    returnFocusRef.current = neighbor ? document.getElementById(deleteButtonId(neighbor.key)) : addButtonRef.current
    return ''
  }

  function restoreFocus(event) {
    event.preventDefault()
    const button = returnFocusRef.current
    const target = button?.isConnected ? button : addButtonRef.current
    target?.focus()
    returnFocusRef.current = null
  }

  return (
    <section aria-labelledby="expense-list-title" className="min-w-0">
      <Card className="gap-0 rounded-lg border border-outline-variant bg-surface-container p-4 text-body text-on-surface ring-0 min-[521px]:p-6">
        <div className="flex flex-col items-start justify-between gap-4 min-[521px]:flex-row">
          <h2 id="expense-list-title" className="text-headline font-bold">Все траты</h2>
          <div className="min-w-0 wrap-anywhere min-[521px]:text-right">
            <p className="text-label text-expense-secondary">За {monthFormatter.format(now)}</p>
            <p className="mt-1 text-expense-total-size font-bold text-expense-total" aria-live="polite">
              {savedExpenses === null ? 'Нет данных' : formatAmount(total)}
            </p>
          </div>
        </div>
        <section className="mt-6 border-t border-expense-divider pt-4" aria-labelledby="category-totals-title">
          <h3 id="category-totals-title" className="mb-2 text-title font-bold">По категориям</h3>
          <dl aria-live="polite">
            {categories.map((category) => (
              <div key={category} className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-4 py-2">
                <dt className="wrap-anywhere text-expense-secondary">{category}</dt>
                <dd className="text-right font-semibold wrap-anywhere">
                  {savedExpenses === null ? 'Нет данных' : formatAmount(totals.get(category))}
                </dd>
              </div>
            ))}
          </dl>
        </section>
        {savedExpenses === null && (
          <p role="status" className="mt-4 text-primary">
            Не удалось прочитать сохранённые траты. Проверьте доступ к данным браузера и перезагрузите страницу.
          </p>
        )}
        {savedExpenses?.length === 0 && (
          <p className="pt-8 pb-4 text-center text-expense-secondary">Пока нет трат</p>
        )}
        {savedExpenses?.length > 0 && (
          <ul className="mt-6" aria-label="Сохранённые траты">
            {savedExpenses.map(({ key, expense }) => (
              <SpendCard
                key={key}
                expense={expense}
                deleteButtonId={deleteButtonId(key)}
                onDelete={(event) => selectExpense(key, event.currentTarget)}
              />
            ))}
          </ul>
        )}
      </Card>
      <DeleteExpenseDialog
        open={selectedKey !== null}
        onClose={() => setSelectedKey(null)}
        onConfirm={confirmDelete}
        onCloseAutoFocus={restoreFocus}
      />
    </section>
  )
}
