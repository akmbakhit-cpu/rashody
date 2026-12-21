import { categories, formatLocalDate, validDate } from './expenses.js'

const storageKey = 'rashody.budgets.v1'
export const budgetReadError = 'Не удалось прочитать сохранённые лимиты. Проверьте доступ к данным браузера и перезагрузите страницу.'

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function sumLimits(limits) {
  return Object.values(limits).reduce((total, limit) => total + limit, 0)
}

export function readBudgets() {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved === null) return {}

    const budgets = JSON.parse(saved)
    if (!isRecord(budgets)) return null

    for (const [month, limits] of Object.entries(budgets)) {
      if (!validDate(`${month}-01`) || !isRecord(limits)) return null
      if (Object.entries(limits).some(([category, limit]) =>
        !categories.includes(category) || !Number.isSafeInteger(limit) || limit <= 0
      ) || !Number.isSafeInteger(sumLimits(limits))) return null
    }

    return budgets
  } catch {
    return null
  }
}

function writeBudget(month, category, amount) {
  if (formatLocalDate(new Date()).slice(0, 7) !== month) {
    return { error: 'Наступил новый месяц. Введите лимит для него.' }
  }

  const saved = readBudgets()
  if (saved === null) return { budgets: null, error: budgetReadError }

  const limits = { ...saved[month], [category]: amount }
  if (!Number.isSafeInteger(sumLimits(limits))) {
    return { fieldError: 'Сумма лимитов слишком велика. Уменьшите лимит.' }
  }

  const budgets = { ...saved, [month]: limits }
  localStorage.setItem(storageKey, JSON.stringify(budgets))
  return { budgets }
}

export async function saveBudget(month, category, amount) {
  try {
    if (navigator.locks) {
      return await navigator.locks.request(storageKey, () => writeBudget(month, category, amount))
    }
    return writeBudget(month, category, amount)
  } catch {
    return { error: 'Не удалось сохранить лимит. Проверьте доступ к хранилищу и попробуйте ещё раз.' }
  }
}
