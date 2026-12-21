import { budgetReadError, sumLimits } from '../budgets.js'
import { categories } from '../expenses.js'
import BudgetAmounts from './BudgetAmounts.jsx'
import CategoryBudget from './CategoryBudget.jsx'
import { Card } from './ui/card.jsx'

const monthFormatter = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' })

export default function BudgetCard({ now, limits, monthTotals, onSave }) {
  const limitCount = Object.keys(limits ?? {}).length
  let totalLimit
  if (limits === null) totalLimit = null
  else if (limitCount > 0) totalLimit = sumLimits(limits)

  return (
    <section aria-labelledby="budget-title" className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1">
      <Card className="gap-0 rounded-lg border border-outline-variant bg-surface-container p-4 text-body text-on-surface ring-0 min-[521px]:p-6">
        <h2 id="budget-title" className="text-headline font-bold">Лимиты категорий</h2>
        <p className="mt-2 text-label text-expense-secondary">На {monthFormatter.format(now)}</p>
        <div className="mt-4 rounded-md bg-surface p-4">
          <h3 className="mb-2 text-title font-bold">Общий бюджет</h3>
          <BudgetAmounts
            limit={totalLimit}
            spent={monthTotals?.total ?? null}
            limitLabel="Бюджет"
            missingLimit="Лимиты не заданы"
          />
          {limitCount > 0 && limitCount < categories.length && (
            <p className="mt-2 text-expense-detail text-expense-secondary">Лимиты заданы не для всех категорий</p>
          )}
        </div>
        {limits === null && <p role="status" className="mt-4 text-primary">{budgetReadError}</p>}
        <div className="mt-4 grid gap-4">
          {categories.map((category) => (
            <CategoryBudget
              key={category}
              category={category}
              limit={limits === null ? null : limits[category]}
              spent={monthTotals?.totals.get(category) ?? null}
              onSave={onSave}
            />
          ))}
        </div>
      </Card>
    </section>
  )
}
