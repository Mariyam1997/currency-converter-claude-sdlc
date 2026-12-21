"use strict";

const RATES_PER_USD = Object.freeze({
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  INR: 83.10,
  JPY: 149.50
});

const MIN_AMOUNT = 0.01;
const MAX_AMOUNT = 999999999.99;
const AMOUNT_PATTERN = /^\d+(?:[.,]\d{1,2})?$/;

function validateAmount(rawAmount) {
  if (typeof rawAmount !== "string" || rawAmount.length === 0) {
    return { valid: false, message: "Enter an amount to convert." };
  }

  if (!AMOUNT_PATTERN.test(rawAmount)) {
    return {
      valid: false,
      message: "Enter a valid decimal amount with no more than two digits after the decimal separator."
    };
  }

  const amount = Number(rawAmount.replace(",", "."));
  if (!Number.isFinite(amount)) {
    return { valid: false, message: "Enter a finite amount." };
  }
  if (amount < MIN_AMOUNT) {
    return { valid: false, message: "Enter an amount of at least 0.01." };
  }
  if (amount > MAX_AMOUNT) {
    return { valid: false, message: "Enter an amount no greater than 999,999,999.99." };
  }

  return { valid: true, amount: amount };
}

function convertAmount(amount, sourceCurrency, targetCurrency) {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new RangeError("The amount must be a positive finite number.");
  }
  if (!Object.hasOwn(RATES_PER_USD, sourceCurrency) ||
      !Object.hasOwn(RATES_PER_USD, targetCurrency)) {
    throw new RangeError("Choose a supported currency.");
  }

  const result = sourceCurrency === targetCurrency
    ? amount
    : (amount / RATES_PER_USD[sourceCurrency]) * RATES_PER_USD[targetCurrency];

  if (!Number.isFinite(result)) {
    throw new RangeError("The conversion result is not finite.");
  }
  return result;
}

function formatCurrency(amount, currency, locale) {
  const formatLocale = locale ||
    (typeof navigator !== "undefined" ? (navigator.language || undefined) : undefined);
  return new Intl.NumberFormat(formatLocale, {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

const HISTORY_STORAGE_KEY = "currency-converter:history:v1";
const HISTORY_MAX_RECORDS = 5;

function isValidHistoryRecord(candidate) {
  if (!candidate || typeof candidate !== "object") {
    return false;
  }
  return (
    typeof candidate.sourceCurrency === "string" && candidate.sourceCurrency.length > 0 &&
    typeof candidate.targetCurrency === "string" && candidate.targetCurrency.length > 0 &&
    Object.hasOwn(RATES_PER_USD, candidate.sourceCurrency) &&
    Object.hasOwn(RATES_PER_USD, candidate.targetCurrency) &&
    typeof candidate.rawAmount === "string" &&
    Number.isFinite(candidate.convertedAmount) &&
    Number.isFinite(candidate.timestamp)
  );
}

function loadHistory() {
  try {
    const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
    const parsed = stored === null ? [] : JSON.parse(stored);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isValidHistoryRecord).slice(0, HISTORY_MAX_RECORDS);
  } catch (error) {
    console.warn("History could not be loaded; starting with an empty history.", error);
    return [];
  }
}

function saveHistory(records) {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch (error) {
    console.warn("History could not be saved; it will not persist across reloads.", error);
    return false;
  }
}

function addHistoryRecord(entry) {
  const updated = [entry, ...loadHistory()].slice(0, HISTORY_MAX_RECORDS);
  saveHistory(updated);
  return updated;
}

function clearHistoryStorage() {
  try {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch (error) {
    console.warn("History could not be cleared from storage.", error);
  }
  return [];
}

if (typeof document !== "undefined") {
  const form = document.querySelector("#conversion-form");
  const amountInput = document.querySelector("#amount");
  const sourceSelect = document.querySelector("#source-currency");
  const targetSelect = document.querySelector("#target-currency");
  const swapButton = document.querySelector("#swap-currencies");
  const resetButton = document.querySelector("#reset-converter");
  const errorMessage = document.querySelector("#amount-error");
  const resultPanel = document.querySelector("#conversion-result");
  const submittedContext = document.querySelector("#submitted-context");
  const resultValue = document.querySelector("#result-value");
  const helpButton = document.querySelector("#help-button");
  const historyList = document.querySelector("#history-list");
  const historyEmptyState = document.querySelector("#history-empty-state");
  const clearHistoryButton = document.querySelector("#clear-history");
  let currentResult = null;
  let historyRecords = [];

  function getHelpDialogHTML() {
    return `
      <dialog id="help-dialog" class="help-dialog" aria-labelledby="help-title">
        <div class="help-dialog-header">
          <h2 id="help-title">How to Use the Currency Converter</h2>
          <button
            type="button"
            class="help-close-button"
            aria-label="Close help dialog">
            ×
          </button>
        </div>
        <div class="help-dialog-content">
          <section class="help-section">
            <h3>How to Use</h3>
            <ol>
              <li>Enter an amount to convert</li>
              <li>Select source currency (From)</li>
              <li>Select target currency (To)</li>
              <li>Click Convert to see the result</li>
              <li>Use Swap button (⇄) to reverse currencies</li>
              <li>Use Reset to clear the form and results</li>
            </ol>
          </section>

          <section class="help-section">
            <h3>Supported Currencies</h3>
            <ul>
              <li><strong>USD</strong> — US Dollar</li>
              <li><strong>EUR</strong> — Euro</li>
              <li><strong>GBP</strong> — British Pound</li>
              <li><strong>INR</strong> — Indian Rupee</li>
              <li><strong>JPY</strong> — Japanese Yen</li>
            </ul>
          </section>

          <section class="help-section">
            <h3>Input Requirements</h3>
            <ul>
              <li>Enter positive amounts only</li>
              <li>Range: 0.01 to 999,999,999.99</li>
              <li>Up to 2 decimal places</li>
              <li>Use period (.) or comma (,) as decimal separator</li>
              <li>No thousands separators</li>
            </ul>
          </section>

          <section class="help-section">
            <h3>Important Note</h3>
            <p><strong>Rates are fixed</strong> in this application and do not reflect live market rates.</p>
          </section>
        </div>
      </dialog>
    `;
  }

  let helpDialogElement = null;
  let previouslyFocusedElement = null;

  function createHelpDialog() {
    // Check if dialog already exists
    if (helpDialogElement) {
      return helpDialogElement;
    }

    // Create dialog from template
    const tempContainer = document.createElement("div");
    tempContainer.innerHTML = getHelpDialogHTML();
    helpDialogElement = tempContainer.firstElementChild;

    // Insert into DOM
    document.body.appendChild(helpDialogElement);

    // Attach close button event listener
    const closeButton = helpDialogElement.querySelector(".help-close-button");
    if (closeButton) {
      closeButton.addEventListener("click", closeHelpDialog);
    }

    // Attach backdrop click listener
    helpDialogElement.addEventListener("click", handleBackdropClick);

    // Attach dialog close event (for ESC key and other close methods)
    helpDialogElement.addEventListener("close", handleDialogClose);

    return helpDialogElement;
  }

  function openHelpDialog() {
    const dialog = createHelpDialog();

    // Store help button reference (more reliable than activeElement)
    previouslyFocusedElement = helpButton;

    // Open dialog as modal
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      // Fallback for browsers without dialog support (unlikely)
      console.warn("Dialog element not supported");
      dialog.setAttribute("open", "");
    }
  }

  function closeHelpDialog() {
    if (helpDialogElement && helpDialogElement.open) {
      helpDialogElement.close();
    }
  }

  function handleDialogClose() {
    // Return focus to previously focused element (help button)
    if (previouslyFocusedElement && typeof previouslyFocusedElement.focus === "function") {
      previouslyFocusedElement.focus();
    }
  }

  function handleBackdropClick(event) {
    // Close dialog if click is on backdrop (outside dialog content)
    const dialog = helpDialogElement;
    if (!dialog) return;

    const rect = dialog.getBoundingClientRect();
    const isInDialog = (
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width
    );

    if (!isInDialog) {
      closeHelpDialog();
    }
  }

  function clearError() {
    errorMessage.textContent = "";
    errorMessage.hidden = true;
    amountInput.setAttribute("aria-invalid", "false");
  }

  function showError(message) {
    errorMessage.textContent = message;
    errorMessage.hidden = false;
    amountInput.setAttribute("aria-invalid", "true");
    amountInput.focus();
  }

  function formatHistoryTimestamp(timestampMs, locale) {
    const formatLocale = locale ||
      (typeof navigator !== "undefined" ? (navigator.language || undefined) : undefined);
    return new Intl.DateTimeFormat(formatLocale, {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(timestampMs);
  }

  function createHistoryListItem(record) {
    const item = document.createElement("li");
    item.className = "history-item";

    const pair = document.createElement("span");
    pair.className = "history-item-pair";
    pair.textContent = record.sourceCurrency + " \u2192 " + record.targetCurrency;

    const amounts = document.createElement("span");
    amounts.className = "history-item-amounts";
    amounts.textContent = record.rawAmount + " \u2192 " +
      formatCurrency(record.convertedAmount, record.targetCurrency);

    const time = document.createElement("time");
    time.className = "history-item-time";
    time.setAttribute("datetime", new Date(record.timestamp).toISOString());
    time.textContent = formatHistoryTimestamp(record.timestamp);

    item.appendChild(pair);
    item.appendChild(amounts);
    item.appendChild(time);

    return item;
  }

  function renderHistory() {
    const items = historyRecords.map(createHistoryListItem);
    historyList.replaceChildren(...items);
    historyList.hidden = historyRecords.length === 0;
    historyEmptyState.hidden = historyRecords.length !== 0;
    clearHistoryButton.classList.toggle("is-inactive", historyRecords.length === 0);
  }

  amountInput.addEventListener("input", clearError);
  sourceSelect.addEventListener("change", clearError);
  targetSelect.addEventListener("change", clearError);

  swapButton.addEventListener("click", function () {
    const previousSource = sourceSelect.value;
    sourceSelect.value = targetSelect.value;
    targetSelect.value = previousSource;
    clearError();
  });

  resetButton.addEventListener("click", function () {
    amountInput.value = "";
    sourceSelect.value = "USD";
    targetSelect.value = "EUR";
    clearError();
    submittedContext.textContent = "";
    resultValue.textContent = "";
    resultPanel.hidden = true;
    currentResult = null;
  });

  // Help button event listener
  if (helpButton) {
    helpButton.addEventListener("click", openHelpDialog);
  }

  clearHistoryButton.addEventListener("click", function () {
    historyRecords = clearHistoryStorage();
    renderHistory();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    clearError();

    const validation = validateAmount(amountInput.value);
    if (!validation.valid) {
      showError(validation.message);
      return;
    }

    try {
      const sourceCurrency = sourceSelect.value;
      const targetCurrency = targetSelect.value;
      const convertedAmount = convertAmount(
        validation.amount,
        sourceCurrency,
        targetCurrency
      );
      const formattedResult = formatCurrency(convertedAmount, targetCurrency);
      const resultSnapshot = Object.freeze({
        rawAmount: amountInput.value,
        amount: validation.amount,
        sourceCurrency: sourceCurrency,
        targetCurrency: targetCurrency,
        convertedAmount: convertedAmount
      });

      currentResult = resultSnapshot;
      submittedContext.textContent =
        "Submitted: " + currentResult.rawAmount + " " +
        currentResult.sourceCurrency + " \u2192 " +
        currentResult.targetCurrency;
      resultValue.textContent = "Result: " + formattedResult;
      resultPanel.hidden = false;
      historyRecords = addHistoryRecord({
        rawAmount: resultSnapshot.rawAmount,
        sourceCurrency: sourceCurrency,
        targetCurrency: targetCurrency,
        convertedAmount: convertedAmount,
        timestamp: Date.now()
      });
      renderHistory();
    } catch (error) {
      showError("The conversion could not be calculated. Check the amount and currencies and try again.");
    }
  });

  historyRecords = loadHistory();
  renderHistory();
}
