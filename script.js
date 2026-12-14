"use strict";

(() => {
  const STORAGE_KEY = "rashody.expenses.v1";
  const BUDGET_KEY = "rashody.budgets.v1";
  const categories = ["Еда", "Транспорт", "Дом", "Другое"];
  const tips = [
    "Записывайте траты сразу после покупки.",
    "Учитывайте даже мелкие покупки.",
    "Задайте лимиты для основных категорий.",
    "Раз в неделю сверяйте траты с чеками.",
    "Сравнивайте расходы с прошлым месяцем."
  ];
  let tipIndex = 0;
  const dailyTip = document.getElementById("daily-tip");
  const nextTipButton = document.getElementById("next-tip");
  const form = document.getElementById("expense-form");
  const amountInput = document.getElementById("amount");
  const categoryInput = document.getElementById("category");
  const dateInput = document.getElementById("date");
  const commentInput = document.getElementById("comment");
  let recheckExpenseFields = false;
  const status = document.getElementById("form-status");
  const feedbackForm = document.getElementById("feedback-form");
  const feedbackStatus = document.getElementById("feedback-status");
  const list = document.getElementById("expense-list");
  const deleteDialog = document.getElementById("delete-dialog");
  let pendingExpense = null;
  let expenses = [];
  let storageReadable = true;
  let budgets = {};
  let budgetsReadable = true;
  let budgetMonth = "";
  const budgetForms = document.getElementById("budget-forms");
  const budgetStatus = document.getElementById("budget-status");
  const toggleReportButton = document.getElementById("toggle-report");
  const reportContent = document.getElementById("report-content");
  const copyReportButton = document.getElementById("copy-report");
  const reportCopyStatus = document.getElementById("report-copy-status");
  const reportCopyFallback = document.getElementById("report-copy-fallback");
  const reportCopyText = document.getElementById("report-copy-text");
  let reportText = "";
  let copyingReport = false;

  // Сворачивает или разворачивает содержимое отчёта.
  function toggleMonthlyReport() {
    if (reportContent.hidden) {
      reportContent.hidden = false;
      toggleReportButton.textContent = "Свернуть";
      toggleReportButton.setAttribute("aria-expanded", "true");
    } else {
      reportContent.hidden = true;
      toggleReportButton.textContent = "Развернуть";
      toggleReportButton.setAttribute("aria-expanded", "false");
    }
  }

  toggleReportButton.addEventListener("click", toggleMonthlyReport);

  copyReportButton.addEventListener("click", async () => {
    renderTotal();
    if (!storageReadable || copyingReport) return;
    const text = reportText;
    copyingReport = true;
    copyReportButton.disabled = true;
    reportCopyStatus.textContent = "";
    reportCopyStatus.classList.remove("failure");
    reportCopyFallback.hidden = true;
    try {
      await navigator.clipboard.writeText(text);
      if (reportText === text) reportCopyStatus.textContent = "Отчёт скопирован";
    } catch {
      if (reportText === text) {
        reportCopyStatus.textContent = "Не удалось скопировать. Выделите и скопируйте текст ниже";
        reportCopyStatus.classList.add("failure");
        reportCopyText.value = text;
        reportCopyFallback.hidden = false;
        reportCopyText.focus();
        reportCopyText.select();
      }
    } finally {
      copyingReport = false;
      copyReportButton.disabled = !storageReadable;
    }
  });

  function setBudgetStatus(message, failure = false) {
    budgetStatus.textContent = message;
    budgetStatus.classList.toggle("failure", failure);
  }

  function loadBudgets() {
    try {
      const saved = localStorage.getItem(BUDGET_KEY);
      if (saved === null) return;
      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Неверные бюджеты");
      for (const [month, limits] of Object.entries(parsed)) {
        if (!validDate(`${month}-01`) || !limits || typeof limits !== "object" || Array.isArray(limits)) {
          throw new Error("Неверный месяц бюджета");
        }
        let total = 0;
        for (const [category, limit] of Object.entries(limits)) {
          if (!categories.includes(category) || !Number.isSafeInteger(limit) || limit <= 0) {
            throw new Error("Неверный лимит");
          }
          total += limit;
          if (!Number.isSafeInteger(total)) throw new Error("Слишком большая сумма лимитов");
        }
      }
      budgets = parsed;
    } catch {
      budgetsReadable = false;
      setBudgetStatus("Не удалось прочитать сохранённые лимиты. Сохранение заблокировано. Проверьте доступ к данным браузера и перезагрузите страницу.", true);
    }
  }

  function renderBudget(now = new Date()) {
    const month = localDate(now).slice(0, 7);
    if (month === budgetMonth) return;
    budgetMonth = month;
    document.getElementById("budget-month").textContent = `На ${new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" }).format(now)}`;
    if (budgetsReadable) setBudgetStatus("");
    budgetForms.replaceChildren();
    categories.forEach((category, index) => {
      const limitForm = document.createElement("form");
      limitForm.className = "budget-form";
      limitForm.noValidate = true;
      const heading = document.createElement("h3");
      heading.id = `budget-category-${index}`;
      heading.textContent = category;
      limitForm.setAttribute("aria-labelledby", heading.id);
      const savedLimit = document.createElement("p");
      savedLimit.className = "budget-limit";
      savedLimit.setAttribute("aria-live", "polite");
      const limit = (budgets[month] || {})[category];
      savedLimit.textContent = !budgetsReadable ? "Лимит: Нет данных"
        : limit === undefined ? "Лимит не задан" : `Лимит: ${money(limit)}`;
      const stats = document.createElement("dl");
      stats.className = "category-totals budget-stats";
      stats.setAttribute("aria-live", "polite");
      for (const name of ["Потрачено", "Осталось"]) {
        const row = document.createElement("div");
        row.className = "grid-cols-[minmax(max-content,1fr)_minmax(0,2fr)]!";
        const label = document.createElement("dt");
        label.textContent = name;
        const value = document.createElement("dd");
        const isSpent = name === "Потрачено";
        label.classList.toggle("whitespace-nowrap", isSpent);
        value.id = `budget-${isSpent ? "spent" : "remaining"}-${index}`;
        row.append(label, value);
        stats.append(row);
      }
      const warning = document.createElement("p");
      warning.id = `budget-warning-${index}`;
      warning.className = "budget-warning";
      warning.setAttribute("aria-live", "polite");
      const label = document.createElement("label");
      label.htmlFor = `budget-${index}`;
      label.textContent = "Лимит, ₸";
      const input = document.createElement("input");
      input.id = label.htmlFor;
      input.type = "text";
      input.inputMode = "numeric";
      input.required = true;
      input.placeholder = "15 000";
      input.value = limit === undefined ? "" : money(limit).replace(" ₸", "");
      input.disabled = !budgetsReadable;
      const error = document.createElement("p");
      error.id = `${input.id}-error`;
      error.className = "error";
      error.setAttribute("aria-live", "polite");
      input.setAttribute("aria-describedby", error.id);
      const button = document.createElement("button");
      button.type = "submit";
      button.textContent = "Сохранить";
      button.disabled = !budgetsReadable;
      limitForm.append(heading, savedLimit, stats, warning, label, input, error, button);
      limitForm.addEventListener("submit", (event) => {
        event.preventDefault();
        // Ввод старого месяца нельзя сохранить в новый даже до срабатывания таймера.
        renderTotal();
        if (budgetMonth !== month || !budgetsReadable) return;
        setBudgetStatus("");
        const amount = parseAmount(input.value);
        setError(input, amount === null ? "Введите положительный целый лимит, например 15 000, в безопасном диапазоне." : "");
        if (amount === null) {
          input.focus();
          return;
        }
        const limits = { ...(budgets[month] || {}), [category]: amount };
        if (!Number.isSafeInteger(Object.values(limits).reduce((sum, value) => sum + value, 0))) {
          setError(input, "Сумма лимитов слишком велика. Уменьшите лимит.");
          input.focus();
          return;
        }
        const next = { ...budgets, [month]: limits };
        try {
          localStorage.setItem(BUDGET_KEY, JSON.stringify(next));
        } catch {
          setBudgetStatus("Не удалось сохранить лимит. Прежний лимит остаётся в силе. Проверьте доступ к хранилищу и попробуйте ещё раз.", true);
          return;
        }
        budgets = next;
        savedLimit.textContent = `Лимит: ${money(amount)}`;
        input.value = money(amount).replace(" ₸", "");
        renderTotal();
        setBudgetStatus(`Лимит «${category}» сохранён.`);
      });
      budgetForms.append(limitForm);
    });
  }

  function localDate(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function validDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split("-").map(Number);
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return year >= 1 && month >= 1 && month <= 12 && day >= 1 && day <= days[month - 1];
  }

  function money(amount) {
    return `${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} ₸`;
  }

  // Читает целую сумму из цифр с пробелами между тысячами или без них.
  function readAmount(trimmed) {
    if (!/^-?(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)$/.test(trimmed)) return NaN;
    return Number(trimmed.replace(/[ \u00a0\u202f]/g, ""));
  }

  // Возвращает подсказку для пустой, неверной или выходящей за пределы суммы.
  function expenseAmountError(amountText, amount) {
    if (amountText === "") return "Введите сумму";
    if (Number.isNaN(amount)) return "Введите сумму в целых тенге, например 5 000";
    if (amount <= 0) return "Сумма должна быть больше 0 ₸";
    if (amount > 10_000_000) return "Сумма должна быть не больше 10 000 000 ₸";
    return "";
  }

  // Возвращает подсказку, если комментарий длиннее 200 символов.
  function expenseCommentError(comment) {
    return comment.length > 200 ? "Комментарий должен быть не длиннее 200 символов" : "";
  }

  // Возвращает подсказку для неверной или будущей даты траты.
  function expenseDateError(date) {
    if (!validDate(date)) return "Выберите корректную дату.";
    if (date > localDate()) return "Дата не может быть в будущем";
    return "";
  }

  // Возвращает положительный целый лимит в безопасном диапазоне.
  function parseAmount(value) {
    const amount = readAmount(value.trim());
    return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
  }

  function monthlyTotal(month, items = expenses) {
    return items.reduce((total, item) => item.date.slice(0, 7) === month ? total + item.amount : total, 0);
  }

  function setStatus(message, failure = false) {
    status.textContent = message;
    status.classList.toggle("failure", failure);
  }

  function setError(input, message) {
    document.getElementById(`${input.id}-error`).textContent = message;
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function loadExpenses() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === null) return;
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) throw new Error("Неверный список");
      const totals = new Map();
      for (const item of parsed) {
        if (!item || !Number.isSafeInteger(item.amount) || item.amount <= 0 ||
            !categories.includes(item.category) || !validDate(item.date) || typeof item.comment !== "string") {
          throw new Error("Неверная запись");
        }
        const month = item.date.slice(0, 7);
        const total = (totals.get(month) || 0) + item.amount;
        if (!Number.isSafeInteger(total)) throw new Error("Слишком большой итог");
        totals.set(month, total);
      }
      expenses = parsed;
    } catch {
      storageReadable = false;
      setStatus("Не удалось прочитать сохранённые траты. Проверьте доступ к данным браузера и перезагрузите страницу.", true);
    }
  }

  function renderTotal() {
    const now = new Date();
    renderBudget(now);
    const month = localDate(now).slice(0, 7);
    document.getElementById("month-label").textContent = `За ${new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" }).format(now)}`;
    const spent = monthlyTotal(month);
    document.getElementById("total").textContent = storageReadable ? money(spent) : "Нет данных";
    document.getElementById("report-month").textContent = new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" }).format(now);
    document.getElementById("report-summary").hidden = !storageReadable;
    document.getElementById("report-error").hidden = storageReadable;
    document.getElementById("report-total").textContent = storageReadable ? money(spent) : "";
    const previousDate = new Date(now.getTime());
    previousDate.setDate(1);
    previousDate.setMonth(previousDate.getMonth() - 1);
    const previousMonth = localDate(previousDate).slice(0, 7);
    const previousSpent = monthlyTotal(previousMonth);
    const difference = spent - previousSpent;
    document.getElementById("report-comparison").hidden = !storageReadable;
    document.getElementById("report-previous-month").textContent = new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" }).format(previousDate);
    document.getElementById("report-previous-total").textContent = storageReadable ? money(previousSpent) : "";
    document.getElementById("report-previous-empty").hidden = !storageReadable || previousSpent > 0;
    document.getElementById("report-difference").textContent = !storageReadable ? "" : difference === 0
      ? "Столько же, сколько в прошлом месяце"
      : `На ${money(Math.abs(difference))} ${difference > 0 ? "больше" : "меньше"} прошлого месяца`;
    const limits = Object.values(budgets[month] || {});
    const budgetTotal = limits.reduce((sum, limit) => sum + limit, 0);
    document.getElementById("budget-total").textContent = !budgetsReadable ? "Нет данных"
      : limits.length ? money(budgetTotal) : "Лимиты не заданы";
    document.getElementById("budget-total-spent").textContent = storageReadable ? money(spent) : "Нет данных";
    document.getElementById("budget-total-remaining").textContent = !budgetsReadable || !storageReadable ? "Нет данных"
      : limits.length ? money(budgetTotal - spent) : "Лимиты не заданы";
    document.getElementById("budget-incomplete").textContent = limits.length > 0 && limits.length < categories.length ? "Лимиты заданы не для всех категорий" : "";
    document.getElementById("budget-total-warning").textContent = storageReadable && limits.length && spent > budgetTotal ? `Перерасход: ${money(spent - budgetTotal)}` : "";
    const totals = new Map(categories.map((category) => [category, 0]));
    for (const item of expenses) {
      if (item.date.slice(0, 7) === month) {
        totals.set(item.category, totals.get(item.category) + item.amount);
      }
    }
    const reportCategories = document.getElementById("report-categories");
    reportCategories.replaceChildren();
    document.getElementById("report-category-summary").hidden = !storageReadable;
    const topCategories = storageReadable ? [...totals]
      .filter(([, total]) => total > 0)
      .sort(([categoryA, totalA], [categoryB, totalB]) =>
        totalB - totalA || categories.indexOf(categoryA) - categories.indexOf(categoryB))
      .slice(0, 3) : [];
    document.getElementById("report-empty").hidden = topCategories.length > 0;
    for (const [category, total] of topCategories) {
      const row = document.createElement("div");
      const label = document.createElement("dt");
      label.textContent = category;
      const amount = document.createElement("dd");
      amount.textContent = money(total);
      row.append(label, amount);
      reportCategories.append(row);
    }
    const nextReportText = storageReadable ? [
      `Отчёт за ${document.getElementById("report-month").textContent}`,
      `Всего: ${money(spent)}`,
      "Самые затратные категории:",
      ...(topCategories.length
        ? topCategories.map(([category, total], index) => `${index + 1}. ${category} — ${money(total)}`)
        : ["Нет трат за месяц"]),
      `Прошлый месяц: ${document.getElementById("report-previous-month").textContent} — ${money(previousSpent)}`,
      ...(previousSpent === 0 ? ["За прошлый месяц нет трат в списке"] : []),
      document.getElementById("report-difference").textContent
    ].join("\n") : "";
    if (reportText !== nextReportText) {
      reportText = nextReportText;
      reportCopyStatus.textContent = "";
      reportCopyStatus.classList.remove("failure");
      reportCopyFallback.hidden = true;
      reportCopyText.value = "";
    }
    copyReportButton.disabled = !storageReadable || copyingReport;
    const categoryTotals = document.getElementById("category-totals");
    categoryTotals.replaceChildren();
    for (const [category, total] of totals) {
      const index = categories.indexOf(category);
      const limit = (budgets[month] || {})[category];
      document.getElementById(`budget-spent-${index}`).textContent = storageReadable ? money(total) : "Нет данных";
      document.getElementById(`budget-remaining-${index}`).textContent = !budgetsReadable || !storageReadable ? "Нет данных"
        : limit === undefined ? "Лимит не задан" : money(limit - total);
      document.getElementById(`budget-warning-${index}`).textContent = storageReadable && limit !== undefined && total > limit ? `Перерасход: ${money(total - limit)}` : "";
      const row = document.createElement("div");
      row.className = "grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-4 py-2";
      const label = document.createElement("dt");
      label.className = "wrap-anywhere text-expense-secondary";
      label.textContent = category;
      const amount = document.createElement("dd");
      amount.className = "m-0! text-right font-semibold wrap-anywhere";
      amount.textContent = storageReadable ? money(total) : "Нет данных";
      row.append(label, amount);
      categoryTotals.append(row);
    }
  }

  // Выводит список сохранённых трат и обновляет итоги.
  function render() {
    list.replaceChildren();
    document.getElementById("empty").hidden = expenses.length > 0 || !storageReadable;
    for (const [index, item] of expenses.entries()) {
      const row = document.createElement("li");
      row.className = "expense border-t border-expense-divider py-4 last:pb-0";
      const heading = document.createElement("div");
      heading.className = "expense-heading flex items-baseline justify-between gap-4";
      const amount = document.createElement("p");
      amount.className = "expense-amount min-w-0 text-expense-amount font-bold wrap-anywhere";
      amount.textContent = money(item.amount);
      const date = document.createElement("time");
      date.className = "shrink-0 text-label text-expense-secondary";
      date.dateTime = item.date;
      date.textContent = item.date.split("-").reverse().join(".");
      heading.append(amount, date);
      const category = document.createElement("p");
      category.className = "expense-category mt-2! text-expense-detail wrap-anywhere text-expense-secondary";
      category.textContent = item.category;
      row.append(heading, category);
      if (item.comment) {
        const comment = document.createElement("p");
        comment.className = "expense-comment mt-2! leading-normal wrap-anywhere whitespace-pre-wrap";
        comment.textContent = item.comment;
        row.append(comment);
      }
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "expense-delete mt-2! min-h-12! w-full! min-w-11 rounded-md! border! border-solid! border-expense-delete-border! bg-surface-container! px-4! py-2! text-expense-delete! hover:bg-expense-delete-hover! min-[521px]:w-auto!";
      deleteButton.textContent = "Удалить";
      deleteButton.setAttribute("aria-label", `Удалить трату: ${money(item.amount)}, ${item.category}, ${date.textContent}`);
      deleteButton.addEventListener("click", () => {
        if (!storageReadable || deleteDialog.open) return;
        pendingExpense = item;
        deleteDialog.returnValue = "cancel";
        deleteDialog.showModal();
      });
      row.append(deleteButton);
      list.append(row);
    }
    renderTotal();
  }

  deleteDialog.addEventListener("close", () => {
    const item = pendingExpense;
    pendingExpense = null;
    if (deleteDialog.returnValue !== "delete" || item === null) return;
    const index = expenses.indexOf(item);
    if (index !== -1) deleteExpense(index);
  });

  function deleteExpense(index) {
    if (!storageReadable) return;
    const next = expenses.filter((_, itemIndex) => itemIndex !== index);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setStatus("Не удалось удалить трату. Проверьте доступ к хранилищу браузера, затем попробуйте ещё раз.", true);
      return;
    }
    expenses = next;
    render();
    setStatus("Трата удалена.");
    const buttons = list.querySelectorAll(".expense-delete");
    const nextFocus = buttons[Math.min(index, buttons.length - 1)] || amountInput;
    nextFocus.focus();
  }

  // Очищает форму обратной связи и показывает сообщение под ней.
  feedbackForm.addEventListener("submit", (event) => {
    event.preventDefault();
    feedbackForm.reset();
    feedbackStatus.textContent = "Спасибо, сообщение получено";
  });

  // Обновляет подсказку под суммой при вводе после ошибки отправки.
  amountInput.addEventListener("input", () => {
    if (!recheckExpenseFields) return;
    const amountText = amountInput.value.trim();
    setError(amountInput, expenseAmountError(amountText, readAmount(amountText)));
  });

  // Обновляет подсказку под комментарием при вводе после ошибки отправки.
  commentInput.addEventListener("input", () => {
    if (!recheckExpenseFields) return;
    setError(commentInput, expenseCommentError(commentInput.value.trim()));
  });

  // Обновляет подсказку под датой при вводе после ошибки отправки.
  dateInput.addEventListener("input", () => {
    if (!recheckExpenseFields) return;
    setError(dateInput, expenseDateError(dateInput.value));
  });

  // Проверяет форму и сохраняет трату.
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!status.classList.contains("failure")) setStatus("");
    const amountText = amountInput.value.trim();
    const amount = readAmount(amountText);
    const comment = commentInput.value.trim();
    setError(amountInput, expenseAmountError(amountText, amount));
    setError(dateInput, expenseDateError(dateInput.value));
    setError(categoryInput, categories.includes(categoryInput.value) ? "" : "Выберите категорию.");
    setError(commentInput, expenseCommentError(comment));
    const invalid = form.querySelector('[aria-invalid="true"]');
    if (invalid) {
      recheckExpenseFields = true;
      invalid.focus();
      return;
    }
    if (!storageReadable) return;
    if (!Number.isSafeInteger(monthlyTotal(dateInput.value.slice(0, 7)) + amount)) {
      setError(amountInput, "Сумма слишком велика: итог месяца выходит за безопасный диапазон.");
      amountInput.focus();
      return;
    }
    const next = [{ amount, category: categoryInput.value, date: dateInput.value, comment }, ...expenses];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setStatus("Не удалось сохранить трату. Проверьте свободное место и доступ к хранилищу браузера, затем попробуйте ещё раз.", true);
      return;
    }
    expenses = next;
    recheckExpenseFields = false;
    amountInput.value = "";
    commentInput.value = "";
    render();
    setStatus("Трата добавлена.");
    amountInput.focus();
  });

  // Показывает приветствие по местному времени и выбирает случайный совет.
  function showGreeting() {
    const hour = new Date().getHours();
    let greeting;

    if (hour < 12) {
      greeting = "Доброе утро";
    } else if (hour < 18) {
      greeting = "Добрый день";
    } else {
      greeting = "Добрый вечер";
    }

    tipIndex = Math.floor(Math.random() * tips.length);

    document.getElementById("greeting").textContent = greeting;
    dailyTip.textContent = tips[tipIndex];
  }

  // Показывает следующий совет и возвращается к первому после последнего.
  function showNextTip() {
    tipIndex += 1;
    if (tipIndex === tips.length) {
      tipIndex = 0;
    }
    dailyTip.textContent = tips[tipIndex];
  }

  nextTipButton.addEventListener("click", showNextTip);
  showGreeting();
  dateInput.value = localDate();
  loadExpenses();
  loadBudgets();
  render();
  // Обновляем месяц и при возвращении на вкладку, и если страница открыта ночью.
  window.addEventListener("focus", renderTotal);
  document.addEventListener("visibilitychange", renderTotal);
  setInterval(renderTotal, 60_000);
})();
