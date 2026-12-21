import { formatAmount } from '../expenses.js'
import { Button } from './ui/button.jsx'

export default function SpendCard({ expense, deleteButtonId, onDelete }) {
  const { category, amount, date, comment } = expense
  const displayDate = date.split('-').reverse().join('.')
  const displayComment = comment.trim()

  return (
    <li className="border-t border-expense-divider py-4 last:pb-0">
      <div className="flex items-baseline justify-between gap-4">
        <p className="min-w-0 text-expense-amount font-bold wrap-anywhere">{formatAmount(amount)}</p>
        <time className="shrink-0 text-label text-expense-secondary" dateTime={date}>{displayDate}</time>
      </div>
      <p className="mt-2 text-expense-detail text-expense-secondary">{category}</p>
      {displayComment && <p className="mt-2 wrap-anywhere whitespace-pre-wrap">{displayComment}</p>}
      <div className="mt-2 flex justify-end">
        <Button
          id={deleteButtonId}
          type="button"
          variant="outline"
          className="min-h-11 min-w-11 px-4 font-semibold text-primary focus-visible:ring-primary"
          aria-label={`Удалить трату ${formatAmount(amount)}, ${category}, ${displayDate}`}
          onClick={onDelete}
        >
          Удалить
        </Button>
      </div>
    </li>
  )
}
