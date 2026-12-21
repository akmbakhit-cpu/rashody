import { formatAmount } from '../expenses.js'

export default function SpendCard({ category, amount, date, comment }) {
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
    </li>
  )
}
