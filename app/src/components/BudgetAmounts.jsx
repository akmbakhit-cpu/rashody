import { formatAmount } from '../expenses.js'

export default function BudgetAmounts({ limit, spent, limitLabel, missingLimit }) {
  const remaining = typeof limit === 'number' && spent !== null ? limit - spent : null
  const limitText = limit === undefined ? missingLimit : limit === null ? 'Нет данных' : formatAmount(limit)
  const remainingText = spent === null || limit === null ? 'Нет данных' : missingLimit
  const rows = [
    [limitLabel, limitText],
    ['Потрачено', spent === null ? 'Нет данных' : formatAmount(spent)],
    ['Осталось', remaining === null ? remainingText : formatAmount(remaining)],
  ]

  return (
    <div aria-live="polite">
      <dl className="space-y-2">
        {rows.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
            <dt className="text-expense-secondary">{label}</dt>
            <dd className="text-right font-semibold wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
      {remaining !== null && remaining < 0 && (
        <p className="mt-2 font-semibold wrap-anywhere text-primary">Перерасход: {formatAmount(-remaining)}</p>
      )}
    </div>
  )
}
