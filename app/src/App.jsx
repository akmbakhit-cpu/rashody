import { useEffect, useRef, useState } from 'react'
import AboutProject from './components/AboutProject.jsx'
import ExpenseList from './components/ExpenseList.jsx'
import ExpenseHeader from './components/ExpenseHeader.jsx'
import SpendForm from './components/SpendForm.jsx'
import { deleteExpense, readExpenses, saveExpense } from './expenses.js'

export default function App() {
  const [savedExpenses, setSavedExpenses] = useState(readExpenses)
  const [now, setNow] = useState(() => new Date())
  const addButtonRef = useRef(null)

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

  return (
    <div className="min-h-screen bg-surface font-ui text-body text-on-surface">
      <div className="mx-auto w-[calc(100%_-_32px)] max-w-[760px] pt-6 pb-6 min-[521px]:pt-12 lg:max-w-[960px]">
        <ExpenseHeader now={now} />
        <main className="grid grid-cols-1 gap-4 min-[521px]:gap-6">
          <SpendForm now={now} onAdd={addExpense} canSave={savedExpenses !== null} triggerRef={addButtonRef} />
          <ExpenseList savedExpenses={savedExpenses} now={now} onDelete={removeExpense} addButtonRef={addButtonRef} />
          <AboutProject />
        </main>
        <footer className="mt-4 text-center text-label text-on-surface-variant min-[521px]:mt-6">
          Данные хранятся только в этом браузере.
        </footer>
      </div>
    </div>
  )
}
