import { useEffect, useRef, useState } from 'react'
import AboutProject from './components/AboutProject.jsx'
import BudgetCard from './components/BudgetCard.jsx'
import ExpenseList from './components/ExpenseList.jsx'
import ExpenseHeader from './components/ExpenseHeader.jsx'
import MonthlyReport from './components/MonthlyReport.jsx'
import SpendForm from './components/SpendForm.jsx'
import { readBudgets, saveBudget } from './budgets.js'
import { deleteExpense, formatLocalDate, getMonthTotals, readExpenses, saveExpense } from './expenses.js'

export default function App() {
  const [savedExpenses, setSavedExpenses] = useState(readExpenses)
  const [savedBudgets, setSavedBudgets] = useState(readBudgets)
  const [now, setNow] = useState(() => new Date())
  const addButtonRef = useRef(null)
  const month = formatLocalDate(now).slice(0, 7)
  const monthTotals = getMonthTotals(savedExpenses, month)
  const previousMonth = new Date(now)
  previousMonth.setDate(1)
  previousMonth.setMonth(previousMonth.getMonth() - 1)
  const previousTotals = getMonthTotals(savedExpenses, formatLocalDate(previousMonth).slice(0, 7))

  useEffect(() => {
    const updateTime = () => setNow(new Date())
    const timer = window.setInterval(updateTime, 60_000)
    window.addEventListener('focus', updateTime)
    document.addEventListener('visibilitychange', updateTime)

    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', updateTime)
      document.removeEventListener('visibilitychange', updateTime)
    }
  }, [])

  async function addExpense(expense) {
    const result = await saveExpense(expense, savedExpenses)
    if (result.error) return result.error

    setSavedExpenses(result.expenses)
    return ''
  }

  async function removeExpense(key) {
    const result = await deleteExpense(key, savedExpenses)
    if (result.error) return result.error

    setSavedExpenses(result.expenses)
    return ''
  }

  async function saveCategoryBudget(category, amount) {
    const result = await saveBudget(month, category, amount)
    if ('budgets' in result) setSavedBudgets(result.budgets)
    setNow(new Date())
    return result
  }

  return (
    <div className="min-h-screen bg-surface font-ui text-body text-on-surface">
      <div className="mx-auto w-[calc(100%_-_32px)] max-w-[760px] pt-6 pb-6 min-[521px]:pt-12 lg:max-w-[960px]">
        <ExpenseHeader now={now} />
        <main className="grid grid-cols-1 gap-4 min-[521px]:gap-6 lg:grid-cols-[384px_minmax(0,1fr)] lg:grid-rows-[auto_1fr_auto] lg:items-start">
          <div className="lg:col-start-2 lg:row-start-1">
            <SpendForm now={now} onAdd={addExpense} canSave={savedExpenses !== null} triggerRef={addButtonRef} />
          </div>
          <BudgetCard
            key={month}
            now={now}
            limits={savedBudgets === null ? null : savedBudgets[month] ?? {}}
            monthTotals={monthTotals}
            onSave={saveCategoryBudget}
          />
          <div className="grid min-w-0 gap-4 min-[521px]:gap-6 lg:col-start-2 lg:row-start-2">
            <MonthlyReport now={now} monthTotals={monthTotals} previousMonth={previousMonth} previousTotals={previousTotals} />
            <ExpenseList savedExpenses={savedExpenses} monthTotals={monthTotals} now={now} onDelete={removeExpense} addButtonRef={addButtonRef} />
          </div>
          <div className="min-w-0 lg:col-span-2">
            <AboutProject />
          </div>
        </main>
        <footer className="mt-4 text-center text-label text-on-surface-variant min-[521px]:mt-6">
          Данные хранятся только в этом браузере.
        </footer>
      </div>
    </div>
  )
}
