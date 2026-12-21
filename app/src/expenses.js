import amountFormatter from './amountFormatter.js'

const storageKey = 'rashody.expenses.v1'
const saveError = 'Не удалось сохранить трату. Проверьте доступ к хранилищу браузера и попробуйте ещё раз.'
const readError = 'Не удалось прочитать сохранённые траты. Проверьте доступ к данным браузера.'
const deleteError = 'Не удалось удалить трату. Проверьте доступ к хранилищу браузера и попробуйте ещё раз.'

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

export function readAmount(text) {
  if (!/^-?(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)$/.test(text)) return NaN
  return Number(text.replace(/[ \u00a0\u202f]/g, ''))
}

export function getMonthTotals(savedExpenses, month) {
  if (savedExpenses === null) return null

  const totals = new Map(categories.map((category) => [category, 0]))
  let total = 0

  for (const { expense } of savedExpenses) {
    if (!expense.date.startsWith(month)) continue

    total += expense.amount
    totals.set(expense.category, totals.get(expense.category) + expense.amount)
  }

  return { total, totals }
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

    return expenses.map((expense, index) => ({ key: expenses.length - index, expense }))
  } catch {
    return null
  }
}

function serializeExpenses(entries) {
  return JSON.stringify(entries.map(({ expense }) => expense))
}

function persistExpenses(expenses) {
  localStorage.setItem(storageKey, serializeExpenses(expenses))
  return { expenses }
}

function writeExpense(expense, currentExpenses) {
  const savedExpenses = readExpenses()
  if (savedExpenses === null || currentExpenses === null) return { error: readError }

  const month = expense.date.slice(0, 7)
  const total = savedExpenses.reduce((sum, entry) => (
    entry.expense.date.startsWith(month) ? sum + entry.expense.amount : sum
  ), expense.amount)
  if (!Number.isSafeInteger(total)) return { error: 'Итог за месяц слишком велик для сохранения.' }

  const highestKey = currentExpenses[0]?.key ?? 0
  const entries = serializeExpenses(savedExpenses) === serializeExpenses(currentExpenses)
    ? currentExpenses
    : savedExpenses.map((entry) => ({ ...entry, key: highestKey + entry.key }))
  const key = (entries[0]?.key ?? 0) + 1
  return persistExpenses([{ key, expense }, ...entries])
}

function removeExpense(key, currentExpenses) {
  const savedExpenses = readExpenses()
  if (savedExpenses === null || currentExpenses === null) return { error: readError }
  if (serializeExpenses(savedExpenses) !== serializeExpenses(currentExpenses)) {
    return { error: 'Список трат изменился в другой вкладке. Обновите страницу и попробуйте ещё раз.' }
  }

  const expenses = currentExpenses.filter((entry) => entry.key !== key)
  if (expenses.length === currentExpenses.length) return { error: deleteError }
  return persistExpenses(expenses)
}

async function updateExpenses(update, error) {
  try {
    // Добавление и удаление используют одну очередь записи для всех вкладок.
    if (navigator.locks) return await navigator.locks.request(storageKey, () => update())
    return update()
  } catch {
    return { error }
  }
}

export function saveExpense(expense, currentExpenses) {
  return updateExpenses(() => writeExpense(expense, currentExpenses), saveError)
}

export function deleteExpense(key, currentExpenses) {
  return updateExpenses(() => removeExpense(key, currentExpenses), deleteError)
}

export function formatAmount(amount) {
  return `${amountFormatter.format(amount).replace(/\s/g, ' ')} ₸`
}
