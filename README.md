# oz2lbs

Simple Chrome extension that converts ounces (`oz`) to pounds (`lbs`) with exact decimal output.

## Why exact?

JavaScript floating-point math can show tiny rounding errors. This extension parses your input as a decimal string and uses `BigInt` long division so the output is mathematically exact.

## Load in Chrome

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select this folder.

## Formula

`pounds = ounces / 16`
