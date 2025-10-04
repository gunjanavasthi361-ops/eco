document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("signup-form");
  const errorEl = document.getElementById("signup-error");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorEl.style.display = "none";
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    try {
      const { token, user } = await register(name, email, password);
      localStorage.setItem("authToken", token);
      localStorage.setItem("authUser", JSON.stringify(user));
      window.location.href = "index.html";
    } catch (err) {
      errorEl.textContent = err.message || "Signup failed";
      errorEl.style.display = "block";
    }
  });

  // render auth nav if present
  try { renderAuthNav(); } catch {}
});






