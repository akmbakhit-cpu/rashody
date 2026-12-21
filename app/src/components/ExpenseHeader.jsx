import { useState } from 'react'
import { Button } from './ui/button.jsx'

const tips = [
  'Записывайте траты сразу после покупки.',
  'Учитывайте даже мелкие покупки.',
  'Задайте лимиты для основных категорий.',
  'Раз в неделю сверяйте траты с чеками.',
  'Сравнивайте расходы с прошлым месяцем.',
]

function getGreeting(hour) {
  if (hour < 12) return 'Доброе утро'
  if (hour < 18) return 'Добрый день'
  return 'Добрый вечер'
}

export default function ExpenseHeader({ now }) {
  const [tipIndex, setTipIndex] = useState(() => Math.floor(Math.random() * tips.length))

  return (
    <header className="mb-6">
      <p className="text-label font-bold tracking-label text-primary uppercase">Личные финансы</p>
      <h1 className="my-2 text-display leading-tight font-bold tracking-display">Учёт расходов</h1>
      <div className="mb-2 grid gap-2">
        <p className="text-title font-bold text-primary">{getGreeting(now.getHours())}</p>
        <p className="text-on-surface-variant">
          <strong>Совет дня.</strong> <span aria-live="polite">{tips[tipIndex]}</span>
        </p>
        <Button
          type="button"
          className="min-h-12 w-fit min-w-11 rounded-xl px-4 font-semibold hover:bg-primary-hover active:bg-primary-pressed focus-visible:ring-primary"
          onClick={() => setTipIndex((index) => (index + 1) % tips.length)}
        >
          Ещё совет
        </Button>
      </div>
      <p className="text-on-surface-variant">Записывайте траты — итог посчитается сам.</p>
    </header>
  )
}
