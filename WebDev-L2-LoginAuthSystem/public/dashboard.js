// =====================================================
//  Dashboard: load the logged-in user and handle logout
// =====================================================

function formatDate(isoText) {
  return new Date(isoText).toLocaleDateString([], { day: "numeric", month: "long", year: "numeric" });
}

function formatDateTime(isoText) {
  return new Date(isoText).toLocaleString([], {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

async function loadUser() {
  try {
    const response = await fetch("/api/me");
    if (!response.ok) {
      window.location.href = "/login.html"; // not logged in
      return;
    }

    const user = await response.json();
    document.getElementById("welcome").textContent = "Welcome, " + user.name + "!";
    document.getElementById("avatar").textContent = user.name.trim().charAt(0).toUpperCase();
    document.getElementById("user-name").textContent = user.name;
    document.getElementById("user-email").textContent = user.email;
    document.getElementById("user-joined").textContent = formatDate(user.createdAt);
    document.getElementById("user-last-login").textContent = user.lastLoginAt
      ? formatDateTime(user.lastLoginAt)
      : "First login";
  } catch (error) {
    window.location.href = "/login.html";
  }
}

document.getElementById("logout-btn").addEventListener("click", async function () {
  await fetch("/api/logout", { method: "POST" });
  window.location.href = "/login.html";
});

// If the user presses the Back button after logging out, check the session again.
window.addEventListener("pageshow", function (event) {
  if (event.persisted) window.location.reload();
});

loadUser();
