import { useState } from 'react'
import SpendCard from './components/SpendCard.jsx'
import SpendForm from './components/SpendForm.jsx'
import amountFormatter from './amountFormatter.js'
import './App.css'

const initialSpends = [
  { id: 1, category: 'Еда', amount: 5000, date: '2026-12-16', comment: 'Продукты на ужин' },
  { id: 2, category: 'Такси', amount: 2500, date: '2026-12-17', comment: '' },
  { id: 3, category: 'Кафе', amount: 12000, date: '2026-12-18', comment: 'Обед с друзьями' },
]

export default function App() {
  const [spends, setSpends] = useState(initialSpends)
  const [showSpends, setShowSpends] = useState(true)
  const total = spends.reduce((sum, spend) => sum + spend.amount, 0)

  function addSpend(spend) {
    const newSpend = { ...spend, id: Date.now() }
    setSpends([...spends, newSpend])
  }

  function deleteSpend(id) {
    setSpends((spends) => spends.filter((spend) => spend.id !== id))
  }

  return (
    <main className="mx-auto max-w-[760px] px-4 py-6 font-ui text-on-surface sm:px-6 sm:py-12">
      <h1 className="mb-6 text-display leading-tight font-bold tracking-display">
        Учёт расходов на React
      </h1>

      <SpendForm onAdd={addSpend} />

      <p className="mb-4 text-headline font-bold text-primary" aria-live="polite">
        Итого: {amountFormatter.format(total)}&nbsp;₸
      </p>

      <button
        type="button"
        className="mb-4 min-h-12 rounded-lg border border-primary px-4 text-label font-semibold text-primary"
        aria-expanded={showSpends}
        onClick={() => setShowSpends((visible) => !visible)}
      >
        {showSpends ? 'Скрыть траты' : 'Показать траты'}
      </button>

      {showSpends && (
        <ul className="grid gap-4">
          {spends.map((spend) => (
            <li key={spend.id}>
              <SpendCard
                id={spend.id}
                category={spend.category}
                amount={spend.amount}
                date={spend.date}
                comment={spend.comment}
                onDelete={deleteSpend}
              />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
