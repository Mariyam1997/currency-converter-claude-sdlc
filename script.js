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
  let currentResult = null;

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
    } catch (error) {
      showError("The conversion could not be calculated. Check the amount and currencies and try again.");
    }
  });
}
