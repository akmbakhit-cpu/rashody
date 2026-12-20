import { useState } from 'react'
import SpendCard from './components/SpendCard.jsx'
import './App.css'

const spends = [
  { id: 1, category: 'Еда', amount: 5000, date: '2026-12-16', comment: 'Продукты на ужин' },
  { id: 2, category: 'Такси', amount: 2500, date: '2026-12-17', comment: '' },
  { id: 3, category: 'Кафе', amount: 12000, date: '2026-12-18', comment: 'Обед с друзьями' },
]

export default function App() {
  const [showSpends, setShowSpends] = useState(true)

  return (
    <main className="mx-auto max-w-[760px] px-4 py-6 font-ui text-on-surface sm:px-6 sm:py-12">
      <h1 className="mb-6 text-display leading-tight font-bold tracking-display">
        Учёт расходов на React
      </h1>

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
                category={spend.category}
                amount={spend.amount}
                date={spend.date}
                comment={spend.comment}
              />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
