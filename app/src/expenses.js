import amountFormatter from './amountFormatter.js'

const storageKey = 'rashody.expenses.v1'
const saveError = 'Не удалось сохранить трату. Проверьте доступ к хранилищу браузера и попробуйте ещё раз.'

export const categories = ['Еда', 'Транспорт', 'Дом', 'Другое']

export function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false

  const [year, month, day] = value.split('-').map(Number)
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  return year >= 1 && month >= 1 && month <= 12 && day >= 1 && day <= days[month - 1]
}

export function formatLocalDate(date) {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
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

    // Номер с конца списка сохраняется при добавлении новой записи в начало.
    return expenses.map((expense, index) => ({ key: `saved-${expenses.length - index}`, expense }))
  } catch {
    return null
  }
}

function writeExpense(expense) {
  const savedExpenses = readExpenses()
  if (savedExpenses === null) {
    return { error: 'Не удалось прочитать сохранённые траты. Проверьте доступ к данным браузера.' }
  }

  const month = expense.date.slice(0, 7)
  const total = savedExpenses.reduce((sum, entry) => (
    entry.expense.date.startsWith(month) ? sum + entry.expense.amount : sum
  ), expense.amount)
  if (!Number.isSafeInteger(total)) return { error: 'Итог за месяц слишком велик для сохранения.' }

  const expenses = [{ key: `saved-${savedExpenses.length + 1}`, expense }, ...savedExpenses]
  localStorage.setItem(storageKey, JSON.stringify(expenses.map((entry) => entry.expense)))

  return { expenses }
}

export async function saveExpense(expense) {
  try {
    // Очерёдность записи защищает от потери трат при добавлении в двух вкладках.
    if (navigator.locks) return await navigator.locks.request(storageKey, () => writeExpense(expense))
    return writeExpense(expense)
  } catch {
    return { error: saveError }
  }
}

export function formatAmount(amount) {
  return `${amountFormatter.format(amount).replace(/\s/g, ' ')} ₸`
}
