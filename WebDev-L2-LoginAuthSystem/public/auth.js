// =====================================================
//  Front-end code for the login and register pages
// =====================================================

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ----- Small helpers -----
function setMessage(text, type) {
  const box = document.getElementById("message");
  box.textContent = text;
  box.className = "message " + (type || "");
}

async function postJson(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  let data = {};
  try {
    data = await response.json();
  } catch (error) {
    // the server did not send JSON; keep data empty
  }
  return { ok: response.ok, data: data };
}

// "Show" / "Hide" button next to a password box
function setupPasswordToggles() {
  document.querySelectorAll(".toggle-pw").forEach(function (button) {
    button.addEventListener("click", function () {
      const box = document.getElementById(button.dataset.target);
      const hidden = box.type === "password";
      box.type = hidden ? "text" : "password";
      box.classList.toggle("is-visible", hidden);
      button.textContent = hidden ? "Hide" : "Show";
    });
  });
}

// ----- Register page -----
function initRegisterPage() {
  const form = document.getElementById("register-form");
  const button = document.getElementById("submit-btn");
  const passwordBox = document.getElementById("password");
  const strengthBar = document.getElementById("strength");
  const strengthLabel = document.getElementById("strength-label");
  const ruleLength = document.getElementById("rule-length");
  const ruleNumber = document.getElementById("rule-number");

  setupPasswordToggles();

  // Update the rules and the strength bar while the user types
  passwordBox.addEventListener("input", function () {
    const password = passwordBox.value;
    const longEnough = password.length >= 8;
    const hasNumber = /\d/.test(password);

    ruleLength.classList.toggle("ok", longEnough);
    ruleNumber.classList.toggle("ok", hasNumber);

    // Strength: 0 = nothing typed, 1 = weak, 2 = okay, 3 = strong
    let level = 0;
    if (password.length > 0) level = 1;
    if (longEnough && hasNumber) level = 2;
    if (level === 2 && password.length >= 12 && /[^A-Za-z0-9]/.test(password)) level = 3;

    strengthBar.className = level === 0 ? "strength" : "strength level-" + level;
    const words = ["Password strength", "Weak", "Okay", "Strong"];
    strengthLabel.textContent = words[level];
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value;

    // Check the form here first (the server checks everything again)
    if (!name || !email || !password) return setMessage("Please fill in all fields.", "error");
    if (!EMAIL_PATTERN.test(email)) return setMessage("Please enter a valid email address.", "error");
    if (password.length < 8) return setMessage("Password must be at least 8 characters long.", "error");
    if (!/\d/.test(password)) return setMessage("Password must contain at least one number.", "error");

    button.disabled = true;
    button.textContent = "Creating account...";
    try {
      const result = await postJson("/api/register", { name: name, email: email, password: password });
      if (result.ok) {
        setMessage(result.data.message + " Redirecting to login...", "success");
        setTimeout(function () {
          window.location.href = "/login.html";
        }, 1200);
      } else {
        setMessage(result.data.error || "Registration failed.", "error");
      }
    } catch (error) {
      setMessage("Could not reach the server.", "error");
    } finally {
      button.disabled = false;
      button.textContent = "Register";
    }
  });
}

// ----- Login page -----
function initLoginPage() {
  const form = document.getElementById("login-form");
  const button = document.getElementById("submit-btn");

  setupPasswordToggles();

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = form.email.value.trim();
    const password = form.password.value;

    if (!email || !password) return setMessage("Please enter your email and password.", "error");

    button.disabled = true;
    button.textContent = "Logging in...";
    try {
      const result = await postJson("/api/login", { email: email, password: password });
      if (result.ok) {
        window.location.href = "/dashboard";
      } else {
        setMessage(result.data.error || "Login failed.", "error");
      }
    } catch (error) {
      setMessage("Could not reach the server.", "error");
    } finally {
      button.disabled = false;
      button.textContent = "Login";
    }
  });
}
