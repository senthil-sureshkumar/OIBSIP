// =====================================================
//  To-Do App  (vanilla JavaScript, saves to localStorage)
// =====================================================

// ----- Grab HTML elements -----
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const formError = document.getElementById("form-error");
const pendingList = document.getElementById("pending-list");
const completedList = document.getElementById("completed-list");
const pendingCount = document.getElementById("pending-count");
const completedCount = document.getElementById("completed-count");
const pendingEmpty = document.getElementById("pending-empty");
const completedEmpty = document.getElementById("completed-empty");
const themeButton = document.getElementById("theme-toggle");
const greeting = document.getElementById("greeting");
const todayText = document.getElementById("today");
const progressText = document.getElementById("progress-text");
const progressPercent = document.getElementById("progress-percent");
const progressFill = document.getElementById("progress-fill");
const clearButton = document.getElementById("clear-completed");

// ----- The list of tasks -----
// Every task looks like: { id, text, done, addedAt, doneAt }
let tasks = loadTasks();

// ----- Saving and loading (localStorage) -----
function loadTasks() {
  try {
    const saved = localStorage.getItem("oibsip-todo-tasks");
    if (saved === null) return [];
    const list = JSON.parse(saved);
    return Array.isArray(list) ? list : [];
  } catch (error) {
    return []; // if anything is wrong with the saved data, start with an empty list
  }
}

function saveTasks() {
  try {
    localStorage.setItem("oibsip-todo-tasks", JSON.stringify(tasks));
  } catch (error) {
    // storage might be blocked; the app still works until the page is closed
  }
}

// ----- Helpers -----
function makeId() {
  return Date.now() + "-" + Math.floor(Math.random() * 100000);
}

function formatTime(milliseconds) {
  const date = new Date(milliseconds);
  return date.toLocaleString([], {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function findTask(id) {
  return tasks.find(function (task) {
    return task.id === id;
  });
}

// ----- Actions (add, complete, delete, edit) -----
function addTask(text) {
  const newTask = {
    id: makeId(),
    text: text,
    done: false,
    addedAt: Date.now(),
    doneAt: null,
  };
  tasks.unshift(newTask); // newest task goes to the top
  saveTasks();
  showTasks();
}

function toggleDone(id) {
  const task = findTask(id);
  if (task === undefined) return;

  task.done = !task.done;
  task.doneAt = task.done ? Date.now() : null;
  saveTasks();
  showTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(function (task) {
    return task.id !== id;
  });
  saveTasks();
  showTasks();
}

function clearCompleted() {
  tasks = tasks.filter(function (task) {
    return !task.done;
  });
  saveTasks();
  showTasks();
}

function saveEditedText(id, newText) {
  const task = findTask(id);
  if (task !== undefined) {
    task.text = newText;
  }
  saveTasks();
  showTasks();
}

// ----- Building the HTML for one task -----
function makeButton(label, extraClass, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = extraClass;
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

function makeTaskItem(task) {
  const item = document.createElement("li");
  item.className = task.done ? "task is-done" : "task";

  // Left side: the text and the time
  const info = document.createElement("div");
  info.className = "task-info";

  const text = document.createElement("span");
  text.className = "task-text";
  text.textContent = task.text; // textContent is safe: typed HTML is shown as plain text

  const time = document.createElement("span");
  time.className = "task-time";
  if (task.done) {
    time.textContent = "Added " + formatTime(task.addedAt) + " / Completed " + formatTime(task.doneAt);
  } else {
    time.textContent = "Added " + formatTime(task.addedAt);
  }

  info.appendChild(text);
  info.appendChild(time);

  // Buttons
  const buttons = document.createElement("div");
  buttons.className = "task-buttons";

  buttons.appendChild(
    makeButton(task.done ? "Undo" : "Mark Complete", "act act-complete", function () {
      toggleDone(task.id);
    })
  );
  buttons.appendChild(
    makeButton("Edit", "act", function () {
      startEditing(item, task);
    })
  );
  buttons.appendChild(
    makeButton("Delete", "act act-delete", function () {
      deleteTask(task.id);
    })
  );

  item.appendChild(info);
  item.appendChild(buttons);
  return item;
}

// Edit a task inside the list (no pop-up window)
function startEditing(item, task) {
  const info = item.querySelector(".task-info");
  const buttons = item.querySelector(".task-buttons");

  const editBox = document.createElement("input");
  editBox.type = "text";
  editBox.className = "edit-input";
  editBox.value = task.text;
  editBox.maxLength = 120;
  editBox.setAttribute("aria-label", "Edit task text");

  info.innerHTML = "";
  info.appendChild(editBox);

  function trySave() {
    const newText = editBox.value.trim();
    if (newText === "") {
      editBox.classList.add("has-error");
      editBox.placeholder = "Task cannot be empty";
      editBox.focus();
      return;
    }
    saveEditedText(task.id, newText);
  }

  buttons.innerHTML = "";
  buttons.appendChild(makeButton("Save", "act act-complete", trySave));
  buttons.appendChild(makeButton("Cancel", "act", showTasks));

  editBox.addEventListener("keydown", function (event) {
    if (event.key === "Enter") trySave();
    if (event.key === "Escape") showTasks();
  });

  editBox.focus();
  editBox.select();
}

// ----- Draw both lists on the page -----
function showTasks() {
  pendingList.innerHTML = "";
  completedList.innerHTML = "";

  let pendingTotal = 0;
  let completedTotal = 0;

  tasks.forEach(function (task) {
    const item = makeTaskItem(task);
    if (task.done) {
      completedList.appendChild(item);
      completedTotal++;
    } else {
      pendingList.appendChild(item);
      pendingTotal++;
    }
  });

  // Counters
  pendingCount.textContent = pendingTotal + " pending";
  completedCount.textContent = completedTotal + " completed";

  // Show the friendly message only when a list is empty
  pendingEmpty.hidden = pendingTotal > 0;
  completedEmpty.hidden = completedTotal > 0;

  // The "Clear completed" button only appears when there is something to clear
  clearButton.hidden = completedTotal === 0;

  // Progress bar at the top
  const total = tasks.length;
  const percent = total === 0 ? 0 : Math.round((completedTotal / total) * 100);
  progressFill.style.width = percent + "%";
  progressPercent.textContent = percent + "%";
  if (total === 0) {
    progressText.textContent = "No tasks yet";
  } else {
    progressText.textContent = completedTotal + " of " + total + " tasks done";
  }
}

// ----- Add-task form -----
taskForm.addEventListener("submit", function (event) {
  event.preventDefault(); // stop the page from reloading

  const text = taskInput.value.trim();
  if (text === "") {
    formError.textContent = "Please type a task before adding.";
    taskInput.focus();
    return;
  }

  formError.textContent = "";
  addTask(text);
  taskInput.value = "";
  taskInput.focus();
});

clearButton.addEventListener("click", clearCompleted);

taskInput.addEventListener("input", function () {
  formError.textContent = ""; // hide the error as soon as the user types
});

// ----- Dark mode -----
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeButton.textContent = theme === "dark" ? "Light mode" : "Dark mode";
  try {
    localStorage.setItem("oibsip-todo-theme", theme);
  } catch (error) {
    // ignore: theme just won't be remembered
  }
}

themeButton.addEventListener("click", function () {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

let savedTheme = "light";
try {
  savedTheme = localStorage.getItem("oibsip-todo-theme") || "light";
} catch (error) {
  savedTheme = "light";
}
applyTheme(savedTheme);

// ----- Greeting and today's date -----
function showGreeting() {
  const now = new Date();
  const hour = now.getHours();
  if (hour < 12) {
    greeting.textContent = "Good morning";
  } else if (hour < 17) {
    greeting.textContent = "Good afternoon";
  } else {
    greeting.textContent = "Good evening";
  }
  todayText.textContent = now.toLocaleDateString([], {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// ----- Start -----
showGreeting();
showTasks();
