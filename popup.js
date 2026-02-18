const ouncesInput = document.getElementById("ounces");
const convertButton = document.getElementById("convert");
const resultEl = document.getElementById("result");
const errorEl = document.getElementById("error");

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

function convert() {
  try {
    const pounds = ouncesToPoundsExact(ouncesInput.value);
    resultEl.textContent = `${pounds} lbs`;
    errorEl.textContent = "";
  } catch (error) {
    resultEl.textContent = "";
    errorEl.textContent = error.message;
  }
}

convertButton.addEventListener("click", convert);
ouncesInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    convert();
  }
});
