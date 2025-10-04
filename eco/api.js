// Centralized API helper
const API_BASE = "http://localhost:5000/api"; // Update if backend runs elsewhere

async function fetchProducts() {
  try {
    const res = await fetch(`${API_BASE}/products`);
    if (!res.ok) throw new Error("Failed to load products");
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
}

async function login(email, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({ message: "Login failed" }));
    throw new Error(data.message || "Login failed");
  }
  return await res.json();
}

async function getMe(token) {
  const res = await fetch(`${API_BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error("Unauthorized");
  return await res.json();
}

async function register(name, email, password) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password })
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({ message: "Signup failed" }));
    throw new Error(data.message || "Signup failed");
  }
  return await res.json();
}

async function getMyDelivery(token) {
  const res = await fetch(`${API_BASE}/users/me/delivery`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) return {};
  return await res.json();
}

async function updateMyDelivery(token, delivery) {
  const res = await fetch(`${API_BASE}/users/me/delivery`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(delivery)
  });
  if (!res.ok) throw new Error("Failed to save delivery info");
  return await res.json();
}

async function createOrder(token, payload) {
  const res = await fetch(`${API_BASE}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("Failed to place order");
  return await res.json();
}

// Auth helpers and Orders API
function getAuthUser() {
  try {
    const raw = localStorage.getItem("authUser");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function logout() {
  localStorage.removeItem("authToken");
  localStorage.removeItem("authUser");
  window.location.href = "index.html";
}

async function fetchMyOrders(token) {
  const res = await fetch(`${API_BASE}/orders/my`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error("Failed to load orders");
  return await res.json();
}

// Render auth-aware navbar placeholders on pages that include them
function renderAuthNav() {
  const user = getAuthUser();
  const userNav = document.getElementById("user-nav");
  const ordersNav = document.getElementById("orders-nav");

  if (ordersNav) ordersNav.style.display = user ? "list-item" : "none";

  if (!userNav) return;

  if (user) {
    userNav.innerHTML = `
      <a href="#" id="logout-link" title="Logout">Logout</a>
    `;
    const logoutLink = document.getElementById("logout-link");
    logoutLink?.addEventListener("click", (e) => {
      e.preventDefault();
      logout();
    });
  } else {
    userNav.innerHTML = `<a href="login.html">Login</a>`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // Update nav if placeholders exist
  try { renderAuthNav(); } catch {}
});
