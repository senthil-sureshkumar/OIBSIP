# Login Authentication System

**OIBSIP Web Development & Designing · Level 2 · Task 4**

A full-stack authentication system with registration, login, a protected dashboard and logout, built with **Node.js, Express, bcryptjs and express-session**.

| Login | Register | Dashboard |
|---|---|---|
| ![Login](./screenshots/login.png) | ![Register](./screenshots/register.png) | ![Dashboard](./screenshots/dashboard.png) |

## Features
- **Registration** with name, email and password
- **Password rule:** at least 8 characters and at least 1 number
- **Duplicate check:** an existing email (case-insensitive) is rejected
- **Login** with email and password
- **Safe error messages:** wrong email and wrong password both return "Invalid email or password."
- **Protected dashboard:** `/dashboard` redirects to the login page without a session
- **Logout** destroys the session and clears the cookie
- **No plain-text passwords:** stored as salted bcrypt hashes
- Validation on the client **and** the server; no empty submissions
- **Live password checklist and strength meter** on the register page
- **Show / Hide** button on password fields
- **Dark developer-tool design** (near-black with an amber accent), centred form card, responsive
- **Sidebar dashboard** with avatar, name, email, member-since date, last login and a security summary
- Session cookie is `httpOnly`, and the session id is regenerated on login
- Dashboard is served from a private `views/` folder, so it can't be opened by file path

## Tech stack
Node.js · Express · bcryptjs · express-session · plain HTML/CSS/JS front end · JSON file storage (`data/users.json`)

## Run it
```bash
cd WebDev-L2-LoginAuthSystem
npm install
npm start
```
Open **http://localhost:3000**

Optional: set a session secret before starting (recommended outside demos):
```bash
# Windows PowerShell
$env:SESSION_SECRET="your-long-random-string"; npm start
```

## API
| Method | Route | Purpose |
|--------|-------|---------|
| POST | `/api/register` | Create an account |
| POST | `/api/login` | Log in and start a session |
| GET | `/api/me` | Current user (login required) |
| POST | `/api/logout` | End the session |
| GET | `/dashboard` | Protected page (login required) |

## Project structure
```
├── server.js          Express app: routes, validation, sessions
├── public/            Login, register pages, CSS and front-end scripts
├── views/             Protected dashboard page
├── data/users.json    Created automatically on first registration (git-ignored)
└── package.json
```

## Notes
A JSON file keeps this project simple for learning. A real production system would use a database such as PostgreSQL, HTTPS, rate limiting and a persistent session store.
