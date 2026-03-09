const ouncesInput = document.getElementById("ounces");
const resultEl = document.getElementById("result");
const errorEl = document.getElementById("error");
const historyEl = document.getElementById("history");
const HISTORY_STORAGE_KEY = "oz2lbsConversionHistory";
const MAX_HISTORY_ITEMS = 3;

let rememberTimerId;

function parseDecimal(value) {
  const input = value.trim();

  if (!input) {
    throw new Error("Enter ounces to convert.");
  }

  const match = input.match(/^([+-])?(?:(\d+)(?:\.(\d*))?|\.(\d+))$/);
  if (!match) {
    throw new Error("Use a valid number (examples: 12, 3.5, .25).");
  }

  const sign = match[1] === "-" ? -1n : 1n;
  const whole = match[2] ?? "0";
  const fractional = match[3] ?? match[4] ?? "";
  const digits = `${whole}${fractional}`.replace(/^0+(?=\d)/, "") || "0";

  return {
    numerator: BigInt(digits) * sign,
    denominator: 10n ** BigInt(fractional.length)
  };
}

function fractionToExactDecimal(numerator, denominator) {
  if (denominator <= 0n) {
    throw new Error("Invalid denominator.");
  }

  if (numerator === 0n) {
    return "0";
  }

  const negative = numerator < 0n;
  let absoluteNumerator = negative ? -numerator : numerator;

  const integerPart = absoluteNumerator / denominator;
  let remainder = absoluteNumerator % denominator;

  if (remainder === 0n) {
    return `${negative ? "-" : ""}${integerPart.toString()}`;
  }

  let decimalPart = "";
  while (remainder !== 0n) {
    remainder *= 10n;
    decimalPart += (remainder / denominator).toString();
    remainder %= denominator;
  }

  decimalPart = decimalPart.replace(/0+$/, "");

  return `${negative ? "-" : ""}${integerPart.toString()}.${decimalPart}`;
}

function ouncesToPoundsExact(value) {
  const { numerator, denominator } = parseDecimal(value);
  return fractionToExactDecimal(numerator, denominator * 16n);
}

function getConversionHistory() {
  try {
    const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!saved) {
      return [];
    }

    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((entry) =>
      entry &&
      typeof entry === "object" &&
      typeof entry.ounces === "string" &&
      typeof entry.pounds === "string"
    );
  } catch {
    return [];
  }
}

function saveConversionHistory(history) {
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
}

function renderConversionHistory(history = getConversionHistory()) {
  historyEl.textContent = "";

  if (history.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "empty";
    emptyItem.textContent = "No conversions yet.";
    historyEl.appendChild(emptyItem);
    return;
  }

  for (const entry of history) {
    const item = document.createElement("li");
    item.textContent = `${entry.ounces} oz = ${entry.pounds} lbs`;
    historyEl.appendChild(item);
  }
}

function rememberConversion(ounces, pounds) {
  const entry = {
    ounces,
    pounds
  };

  const currentHistory = getConversionHistory();
  const nextHistory = [
    entry,
    ...currentHistory.filter((item) => !(item.ounces === ounces && item.pounds === pounds))
  ].slice(0, MAX_HISTORY_ITEMS);

  saveConversionHistory(nextHistory);
  renderConversionHistory(nextHistory);
}

function convertRealtime() {
  const ounces = ouncesInput.value.trim();

  if (!ounces) {
    resultEl.textContent = "";
    errorEl.textContent = "";
    return null;
  }

  try {
    const pounds = ouncesToPoundsExact(ounces);
    resultEl.textContent = `${pounds} lbs`;
    errorEl.textContent = "";
    return { ounces, pounds };
  } catch (error) {
    resultEl.textContent = "";
    errorEl.textContent = error.message;
    return null;
  }
}

function commitCurrentConversion() {
  const conversion = convertRealtime();
  if (conversion) {
    rememberConversion(conversion.ounces, conversion.pounds);
  }
}

ouncesInput.addEventListener("input", () => {
  convertRealtime();
  window.clearTimeout(rememberTimerId);
  rememberTimerId = window.setTimeout(commitCurrentConversion, 350);
});

ouncesInput.addEventListener("blur", () => {
  window.clearTimeout(rememberTimerId);
  commitCurrentConversion();
});

ouncesInput.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") {
    return;
  }

  event.preventDefault();
  window.clearTimeout(rememberTimerId);
  commitCurrentConversion();
});

renderConversionHistory();
convertRealtime();
