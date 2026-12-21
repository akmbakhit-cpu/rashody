import amountFormatter from './amountFormatter.js'

const storageKey = 'rashody.expenses.v1'

export const categories = ['Еда', 'Транспорт', 'Дом', 'Другое']

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false

  const [year, month, day] = value.split('-').map(Number)
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  return year >= 1 && month >= 1 && month <= 12 && day >= 1 && day <= days[month - 1]
}

export function readExpenses() {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved === null) return []

    const expenses = JSON.parse(saved)
    if (!Array.isArray(expenses)) return null

    const monthlyTotals = new Map()
    for (const expense of expenses) {
      if (!expense || !Number.isSafeInteger(expense.amount) || expense.amount <= 0 ||
          !categories.includes(expense.category) || !validDate(expense.date) ||
          typeof expense.comment !== 'string') {
        return null
      }

      const month = expense.date.slice(0, 7)
      const total = (monthlyTotals.get(month) ?? 0) + expense.amount
      if (!Number.isSafeInteger(total)) return null
      monthlyTotals.set(month, total)
    }

    // Порядок уже сохранён от новых записей к старым. У старых записей может не быть ID.
    return expenses.map((expense, index) => ({ key: `saved-${index}`, expense }))
  } catch {
    return null
  }
}

export function formatAmount(amount) {
  return `${amountFormatter.format(amount).replace(/\s/g, ' ')} ₸`
}
