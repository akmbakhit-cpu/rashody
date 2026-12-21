import { formatAmount } from '../expenses.js'

export default function ReportRows({ rows }) {
  return (
    <dl>
      {rows.map(([label, amount]) => (
        <div key={label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-4 py-2">
          <dt className="wrap-anywhere text-expense-secondary">{label}</dt>
          <dd className="text-right font-semibold wrap-anywhere">{formatAmount(amount)}</dd>
        </div>
      ))}
    </dl>
  )
}
