const amountFormatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })

export default function SpendCard({ category, amount, date, comment = '' }) {
  const displayAmount = Number.isFinite(amount) ? amountFormatter.format(amount) : ''
  const displayDate = date.split('-').reverse().join('.')
  const displayComment = comment.trim()

  return (
    <article className="rounded-lg border border-outline-variant bg-surface-container p-4 shadow-level-1 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h2 className="text-headline font-bold wrap-anywhere">{category}</h2>
        {displayAmount && (
          <p className="text-headline font-bold whitespace-nowrap text-primary">{displayAmount}&nbsp;₸</p>
        )}
      </div>
      <time className="mt-2 block text-label text-on-surface-variant" dateTime={date}>
        {displayDate}
      </time>
      {displayComment && (
        <p className="mt-2 text-body wrap-anywhere text-on-surface-variant">{displayComment}</p>
      )}
    </article>
  )
}
