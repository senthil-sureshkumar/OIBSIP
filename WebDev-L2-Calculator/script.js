// =====================================================
//  Calculator  (no eval, all the maths is written by hand)
// =====================================================

// ----- Variables that remember the calculator's state -----
let currentNumber = "";   // the number the user is typing right now, e.g. "12.5"
let parts = [];           // finished numbers and operators, e.g. [5, "+", 3]
let showingResult = false; // true right after "=" is pressed
let errorMessage = "";    // filled when something goes wrong (like divide by zero)

// ----- Grab the HTML elements we need -----
const displayBox = document.getElementById("display");
const expressionBox = document.getElementById("expression");
const allButtons = document.querySelectorAll(".key");

// ----- Small helper functions -----
function isOperator(value) {
  return value === "+" || value === "−" || value === "×" || value === "÷";
}

// Fixes tiny decimal mistakes, so 0.1 + 0.2 gives 0.3 and not 0.30000000000000004
function roundNicely(number) {
  return parseFloat(number.toPrecision(12));
}

// If the last answer was shown and the user starts typing a new number, start fresh
function startNewIfNeeded() {
  if (showingResult) {
    parts = [];
    currentNumber = "";
    showingResult = false;
  }
}

// ----- The maths -----
// Takes a list like [5, "+", 3, "×", 2] and returns the answer (11).
// Multiplication and division are done FIRST, then addition and subtraction.
function calculate(list) {
  // Remove an operator at the end, e.g. "5 +" becomes "5"
  if (isOperator(list[list.length - 1])) {
    list = list.slice(0, -1);
  }

  // Step 1: handle × and ÷
  let afterFirstPass = [list[0]];
  for (let i = 1; i < list.length; i += 2) {
    const operator = list[i];
    const nextNumber = list[i + 1];

    if (operator === "×") {
      const previous = afterFirstPass.pop();
      afterFirstPass.push(previous * nextNumber);
    } else if (operator === "÷") {
      if (nextNumber === 0) {
        return "ERROR"; // dividing by zero is not allowed
      }
      const previous = afterFirstPass.pop();
      afterFirstPass.push(previous / nextNumber);
    } else {
      // + or −: keep them for step 2
      afterFirstPass.push(operator);
      afterFirstPass.push(nextNumber);
    }
  }

  // Step 2: handle + and − from left to right
  let answer = afterFirstPass[0];
  for (let i = 1; i < afterFirstPass.length; i += 2) {
    const operator = afterFirstPass[i];
    const nextNumber = afterFirstPass[i + 1];
    if (operator === "+") {
      answer = answer + nextNumber;
    } else {
      answer = answer - nextNumber;
    }
  }

  return roundNicely(answer);
}

// ----- What happens when each kind of button is pressed -----
function pressDigit(digit) {
  startNewIfNeeded();
  errorMessage = "";
  if (currentNumber.length >= 15) return;      // limit the length
  if (currentNumber === "0") {
    currentNumber = digit;                      // avoid numbers like 007
  } else {
    currentNumber = currentNumber + digit;
  }
}

function pressDecimal() {
  startNewIfNeeded();
  errorMessage = "";
  if (currentNumber.includes(".")) return;      // only one decimal point allowed
  if (currentNumber === "") {
    currentNumber = "0.";
  } else {
    currentNumber = currentNumber + ".";
  }
}

function pressOperator(operator) {
  errorMessage = "";
  showingResult = false; // lets the user keep calculating with the last answer

  if (currentNumber !== "") {
    // Save the typed number, then the operator
    parts.push(parseFloat(currentNumber));
    parts.push(operator);
    currentNumber = "";
  } else if (parts.length > 0) {
    // No new number typed: the user is changing their mind about the operator
    if (isOperator(parts[parts.length - 1])) {
      parts[parts.length - 1] = operator;
    } else {
      parts.push(operator);
    }
  }
}

function pressEquals() {
  if (currentNumber === "" && parts.length === 0) return;

  let list = parts.slice(); // copy
  if (currentNumber !== "") {
    list.push(parseFloat(currentNumber));
  }

  const answer = calculate(list);

  if (answer === "ERROR") {
    errorMessage = "Cannot divide by zero";
    parts = [];
    currentNumber = "";
    showingResult = false;
  } else {
    parts = [];
    currentNumber = String(answer);
    showingResult = true;
  }
}

function pressClear() {
  parts = [];
  currentNumber = "";
  showingResult = false;
  errorMessage = "";
}

function pressBackspace() {
  if (errorMessage !== "") {
    pressClear();
    return;
  }
  if (showingResult) return; // use C to clear a finished answer

  if (currentNumber !== "") {
    currentNumber = currentNumber.slice(0, -1);
  } else if (parts.length > 0) {
    // Take the last item back so it can be edited
    const last = parts.pop();
    if (!isOperator(last)) {
      currentNumber = String(last).slice(0, -1);
    }
  }
}

// ----- Show things on the screen -----
function updateScreen() {
  // Top line: everything typed so far, e.g. "5 + 3 ×"
  let text = "";
  for (let i = 0; i < parts.length; i++) {
    text += isOperator(parts[i]) ? " " + parts[i] + " " : parts[i];
  }
  expressionBox.textContent = text;

  // Main line: error, current number, last saved number, or 0
  if (errorMessage !== "") {
    displayBox.textContent = errorMessage;
  } else if (currentNumber !== "") {
    displayBox.textContent = currentNumber;
  } else if (parts.length > 0) {
    const last = parts[parts.length - 1];
    displayBox.textContent = isOperator(last) ? parts[parts.length - 2] : last;
  } else {
    displayBox.textContent = "0";
  }

  // Styling helpers: red text for errors, smaller text for long numbers
  displayBox.classList.toggle("is-error", errorMessage !== "");
  displayBox.classList.toggle("is-long", displayBox.textContent.length > 11);
}

// ----- Connect buttons to the functions above -----
function handleAction(action, value) {
  if (action === "digit") pressDigit(value);
  else if (action === "decimal") pressDecimal();
  else if (action === "operator") pressOperator(value);
  else if (action === "equals") pressEquals();
  else if (action === "clear") pressClear();
  else if (action === "backspace") pressBackspace();

  updateScreen();
}

// Each button gets its own click listener (no inline onclick in the HTML)
allButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    handleAction(button.dataset.action, button.dataset.value);
  });
});

// ----- Keyboard support -----
document.addEventListener("keydown", function (event) {
  const key = event.key;

  if (key >= "0" && key <= "9") {
    handleAction("digit", key);
  } else if (key === ".") {
    handleAction("decimal");
  } else if (key === "+") {
    handleAction("operator", "+");
  } else if (key === "-") {
    handleAction("operator", "−");
  } else if (key === "*" || key === "x" || key === "X") {
    handleAction("operator", "×");
  } else if (key === "/") {
    event.preventDefault(); // stops "/" opening quick-find in some browsers
    handleAction("operator", "÷");
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    handleAction("equals");
  } else if (key === "Backspace") {
    handleAction("backspace");
  } else if (key === "Escape" || key === "Delete") {
    handleAction("clear");
  }
});

updateScreen(); // show "0" when the page first loads
