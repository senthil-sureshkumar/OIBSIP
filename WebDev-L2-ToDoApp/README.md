# To-Do Web App

**OIBSIP Web Development & Designing · Level 2 · Task 3**

An interactive to-do list built with HTML5, CSS3 and vanilla JavaScript. Tasks are organised into Pending and Completed lists and saved in the browser.

| Light | Dark |
|---|---|
| ![To-Do app, light mode](./screenshots/todo-desktop.png) | ![To-Do app, dark mode](./screenshots/todo-dark.png) |

## Features
- Add tasks with the input box and the **Add Task** button (or Enter)
- New tasks appear instantly in **Pending Tasks**
- **Mark Complete** moves a task to **Completed Tasks** (**Undo** moves it back)
- **Edit** a task inline (Save, Cancel, Enter and Esc all work)
- **Delete** a task from either list
- Live counters: "X pending" and "Y completed"
- Friendly empty-state messages for both lists
- **Bonus:** timestamps for when a task was added and completed
- **Bonus:** tasks persist after a page refresh using `localStorage`
- Input validation: empty tasks are rejected
- Text is inserted with `textContent`, so typed HTML cannot be injected
- **Progress bar** in the header showing how many tasks are done
- **Greeting and today's date** that change with the time of day
- **Clear completed** button to tidy the finished list
- **Dark mode** toggle (remembered after a refresh)
- Responsive layout: two columns on desktop, one on mobile

## Run it
No install needed. Open `index.html` in any browser.

## Files
| File | Purpose |
|------|---------|
| `index.html` | Page structure |
| `style.css` | Styling and responsive layout |
| `script.js` | Task list, add/complete/edit/delete, progress bar, localStorage and dark mode |
