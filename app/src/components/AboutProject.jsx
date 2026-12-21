import screenshot from '../assets/images/screenshot.png'
import { Card } from './ui/card.jsx'

export default function AboutProject() {
  return (
    <section aria-labelledby="about-title" className="min-w-0">
      <Card className="gap-0 rounded-lg border border-outline-variant bg-surface-container p-4 text-body text-on-surface ring-0 min-[521px]:p-6">
        <h2 id="about-title" className="mb-4 text-headline font-bold">О проекте</h2>
        <p className="text-on-surface-variant">
          Эта страница для тех, кто хочет вести личный учёт расходов за месяц, видеть итоги по категориям,
          следить за лимитами и подводить итоги в отчёте.
        </p>
        <ul className="mt-2 list-disc pl-6">
          <li>Записывать траты и смотреть суммы по категориям.</li>
          <li>Задавать лимиты и видеть, сколько денег осталось.</li>
          <li>Сравнивать расходы с прошлым месяцем и копировать отчёт.</li>
        </ul>
        <a
          className="inline-flex min-h-11 w-fit items-center rounded-xs font-semibold text-expense-total underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          href="https://github.com/akmbakhit-cpu/rashody"
          target="_blank"
          rel="noopener noreferrer"
        >
          Репозиторий на GitHub
        </a>
        <figure className="mt-2">
          <img
            className="h-auto w-full rounded-md border border-outline-variant"
            src={screenshot}
            alt="Список трат и суммы по категориям в разделе «Все траты»"
            width="1178"
            height="854"
          />
          <figcaption className="mt-2 text-label text-on-surface-variant">Пример списка расходов</figcaption>
        </figure>
      </Card>
    </section>
  )
}
