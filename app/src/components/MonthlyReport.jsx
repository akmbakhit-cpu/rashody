import { useId, useState } from 'react'
import { formatAmount } from '../expenses.js'
import ReportRows from './ReportRows.jsx'
import { Button } from './ui/button.jsx'
import { Card } from './ui/card.jsx'
import { Label } from './ui/label.jsx'

const monthFormatter = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' })

function describeDifference(difference) {
  if (difference === 0) return 'Столько же, сколько в прошлом месяце'
  const direction = difference > 0 ? 'больше' : 'меньше'
  return `На ${formatAmount(Math.abs(difference))} ${direction} прошлого месяца`
}

export default function MonthlyReport({ now, monthTotals, previousMonth, previousTotals }) {
  const [expanded, setExpanded] = useState(true)
  const [copyAttempt, setCopyAttempt] = useState(null)
  const id = useId()
  const currentLabel = monthFormatter.format(now)
  const previousLabel = monthFormatter.format(previousMonth)
  const hasTotals = monthTotals !== null && previousTotals !== null
  const topCategories = hasTotals
    ? [...monthTotals.totals].filter(([, amount]) => amount > 0).sort((first, second) => second[1] - first[1]).slice(0, 3)
    : []
  const difference = hasTotals ? describeDifference(monthTotals.total - previousTotals.total) : ''
  const reportText = hasTotals ? [
    `Отчёт за ${currentLabel}`,
    `Всего: ${formatAmount(monthTotals.total)}`,
    '',
    'Самые затратные категории',
    ...(topCategories.length ? topCategories.map(([category, amount]) => `${category}: ${formatAmount(amount)}`) : ['Нет трат за месяц']),
    '',
    `Прошлый месяц: ${previousLabel} — ${formatAmount(previousTotals.total)}`,
    difference,
  ].join('\n') : ''
  const copyStatus = copyAttempt?.text === reportText ? copyAttempt.status : ''

  async function copyReport() {
    if (copyAttempt?.status === 'pending') return
    setCopyAttempt({ text: reportText, status: 'pending' })
    try {
      await navigator.clipboard.writeText(reportText)
      setCopyAttempt({ text: reportText, status: 'success' })
    } catch {
      setCopyAttempt({ text: reportText, status: 'failure' })
    }
  }

  return (
    <section aria-labelledby={`${id}-title`} className="min-w-0">
      <Card className="gap-0 rounded-lg border border-outline-variant bg-surface-container p-4 text-body text-on-surface ring-0 min-[521px]:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id={`${id}-title`} className="text-headline font-bold">Отчёт за месяц</h2>
          <Button type="button" variant="outline" className="min-h-11 min-w-11 px-4 focus-visible:ring-primary"
            aria-expanded={expanded} aria-controls={`${id}-content`} onClick={() => setExpanded(!expanded)}>
            {expanded ? 'Свернуть' : 'Развернуть'}
          </Button>
        </div>
        <div id={`${id}-content`} className="mt-4" hidden={!expanded}>
          <p className="text-label text-expense-secondary">{currentLabel}</p>
          {hasTotals ? (
            <>
              <div aria-live="polite">
                <ReportRows rows={[['Всего', monthTotals.total]]} />
                <div className="mt-4 border-t border-expense-divider pt-4">
                  <h3 className="text-title font-bold">Самые затратные категории</h3>
                  {topCategories.length ? <ReportRows rows={topCategories} /> : (
                    <p className="mt-2 text-expense-secondary">Нет трат за месяц</p>
                  )}
                </div>
                <div className="mt-4 border-t border-expense-divider pt-4">
                  <h3 className="text-title font-bold">Прошлый месяц</h3>
                  <p className="mt-2 text-label text-expense-secondary">{previousLabel}</p>
                  <ReportRows rows={[['Всего', previousTotals.total]]} />
                  <p className="mt-2 font-semibold wrap-anywhere">{difference}</p>
                </div>
              </div>
              <Button type="button" className="mt-4 min-h-11 min-w-11 px-4 focus-visible:ring-primary"
                aria-disabled={copyAttempt?.status === 'pending'} onClick={copyReport}>
                Скопировать отчёт
              </Button>
              <div role="status">
                {copyStatus === 'success' && <p className="mt-2 text-expense-total">Отчёт скопирован</p>}
                {copyStatus === 'failure' && (
                  <p id={`${id}-copy-status`} className="mt-2 text-primary">Не удалось скопировать. Выделите и скопируйте текст ниже.</p>
                )}
              </div>
              {copyStatus === 'failure' && (
                <div className="mt-4">
                  <Label htmlFor={`${id}-copy-text`}>Текст отчёта</Label>
                  <textarea id={`${id}-copy-text`} value={reportText} readOnly rows={8} spellCheck={false}
                    aria-describedby={`${id}-copy-status`}
                    className="mt-2 min-h-11 w-full resize-y rounded-sm border border-outline-variant bg-surface p-2 focus-visible:outline-2 focus-visible:outline-primary" />
                </div>
              )}
            </>
          ) : (
            <p role="status" className="mt-2 text-primary">Отчёт недоступен. Не удалось прочитать траты.</p>
          )}
        </div>
      </Card>
    </section>
  )
}
