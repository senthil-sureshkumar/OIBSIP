# Calculator

**OIBSIP Web Development & Designing · Level 2 · Task 1**

A browser-based calculator built with HTML5, CSS3 and vanilla JavaScript. The calculation logic is written from scratch, with **no `eval()`**.

![Calculator on desktop](./screenshots/calculator-desktop.png)

## Features
- Display screen with a small expression line above the main result
- Digits 0–9 and a decimal point (only one decimal point per number)
- Operators: + − × ÷, with correct precedence (`5 + 3 × 2 = 11`)
- Operator chaining, and continuing from a result without resetting
- Equals (=), Clear (C) and Backspace (⌫)
- Division by zero shows an error message instead of crashing
- Floating-point clean-up (`0.1 + 0.2 = 0.3`)
- Keyboard support (0-9, + - * /, Enter, Backspace, Esc)
- CSS Grid button layout, responsive down to small phones
- Event listeners on every button (no inline `onclick`)

## How it works
The numbers and operators are stored in a list (`[5, "+", 3, "×", 2]`). When you press `=`, the `calculate()` function goes through the list twice: first it does × and ÷, then + and −. Each button type has its own small function (`pressDigit`, `pressOperator`, `pressEquals` and so on), so the code is easy to follow and debug.

## Run it
No install needed. Open `index.html` in any browser.

## Files
| File | Purpose |
|------|---------|
| `index.html` | Page structure and buttons |
| `style.css` | Layout (CSS Grid) and theme |
| `script.js` | All the logic: maths, button handling, keyboard support and screen updates |
