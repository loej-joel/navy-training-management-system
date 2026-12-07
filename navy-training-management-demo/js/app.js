// Frontend-only demonstration authentication. Replace with server-side authentication before production.
const DEMO_USER = "admin";
const DEMO_PASSWORD = "navy123";

if (location.pathname.endsWith("login.html")) {
  const form = document.getElementById("loginForm");
  if (form) form.addEventListener("submit", (event) => {
    event.preventDefault();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const error = document.getElementById("loginError");
    if (username === DEMO_USER && password === DEMO_PASSWORD) {
      sessionStorage.setItem("trainingDemoLoggedIn", "true");
      location.href = "dashboard.html";
    } else {
      error.textContent = "Incorrect demo username or password. Please try again.";
    }
  });
}

if (location.pathname.endsWith("dashboard.html")) {
  if (sessionStorage.getItem("trainingDemoLoggedIn") !== "true") {
    location.replace("login.html");
  }
}

if (location.pathname.endsWith("logout.html")) {
  sessionStorage.removeItem("trainingDemoLoggedIn");
}
