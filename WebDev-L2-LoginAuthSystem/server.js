/* Login Authentication System
 * Node.js + Express + bcryptjs (password hashing) + express-session (login sessions)
 * Users are stored in data/users.json (a simple JSON "database").
 */
const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// ----- Simple JSON user store -----
const DATA_DIR = path.join(__dirname, "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");

function readUsers() {
  try {
    return JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
  } catch (error) {
    return []; // file missing or empty: no users yet
  }
}

function writeUsers(users) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

// ----- Validation helpers -----
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

/** Password rule from the task: at least 8 characters and at least 1 number. */
function passwordProblem(password) {
  if (typeof password !== "string" || password.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  if (!/\d/.test(password)) {
    return "Password must contain at least one number.";
  }
  return null;
}

// ----- Middleware -----
app.use(express.json());
app.use(
  session({
    // Set SESSION_SECRET in the environment for real use. The fallback is for local demos only.
    secret: process.env.SESSION_SECRET || "oibsip-demo-secret-change-me",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true, // JavaScript in the browser cannot read the cookie
      sameSite: "lax",
      maxAge: 1000 * 60 * 60, // 1 hour
    },
  })
);

// Never let the browser cache protected pages (so Back button after logout is safe)
function noCache(req, res, next) {
  res.set("Cache-Control", "no-store");
  next();
}

function requireLogin(req, res, next) {
  if (req.session && req.session.userId) return next();
  // API calls get JSON, page requests are redirected to the login page
  if (req.path.startsWith("/api/")) {
    return res.status(401).json({ error: "Not logged in." });
  }
  return res.redirect("/login.html");
}

// ----- Static public pages (login + register + styles) -----
app.use(express.static(path.join(__dirname, "public"), { index: false }));

// Home: send people to the right place
app.get("/", (req, res) => {
  res.redirect(req.session && req.session.userId ? "/dashboard" : "/login.html");
});

// ----- Protected page -----
app.get("/dashboard", noCache, requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "views", "dashboard.html"));
});

// ----- API -----
app.post("/api/register", async (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = normalizeEmail(req.body.email);
  const password = req.body.password;

  if (!name || !email || !password) {
    return res.status(400).json({ error: "Please fill in all fields." });
  }
  if (!EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  const problem = passwordProblem(password);
  if (problem) return res.status(400).json({ error: problem });

  const users = readUsers();
  if (users.some((u) => u.email === email)) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }

  const passwordHash = await bcrypt.hash(password, 10); // salted bcrypt hash
  users.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    name,
    email,
    passwordHash,
    createdAt: new Date().toISOString(),
  });
  writeUsers(users);

  res.status(201).json({ message: "Account created. You can log in now." });
});

app.post("/api/login", async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const password = req.body.password;

  if (!email || !password) {
    return res.status(400).json({ error: "Please enter your email and password." });
  }

  const user = readUsers().find((u) => u.email === email);
  // Same message for "no such user" and "wrong password" so attackers can't tell which was wrong.
  const genericError = "Invalid email or password.";
  if (!user) return res.status(401).json({ error: genericError });

  const matches = await bcrypt.compare(String(password), user.passwordHash);
  if (!matches) return res.status(401).json({ error: genericError });

  // Remember when the user last logged in (shown on the dashboard)
  const allUsers = readUsers();
  const record = allUsers.find((u) => u.id === user.id);
  if (record) {
    record.lastLoginAt = new Date().toISOString();
    writeUsers(allUsers);
  }

  // Create a fresh session id after login (prevents session fixation)
  req.session.regenerate((err) => {
    if (err) return res.status(500).json({ error: "Could not start a session." });
    req.session.userId = user.id;
    res.json({ message: "Login successful." });
  });
});

app.get("/api/me", noCache, requireLogin, (req, res) => {
  const user = readUsers().find((u) => u.id === req.session.userId);
  if (!user) {
    // user was removed while the session was still alive
    return req.session.destroy(() => res.status(401).json({ error: "Not logged in." }));
  }
  res.json({
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt || null,
  });
});

app.post("/api/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.json({ message: "Logged out." });
  });
});

// ----- Start -----
if (require.main === module) {
  app.listen(PORT, () => {
    console.log("Server running at http://localhost:" + PORT);
  });
}

module.exports = app;
