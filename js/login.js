// DOM Elements
const wrapper = document.querySelector(".wrapper");
const registerLink = document.querySelector(".register-link");
const loginLink = document.querySelector(".login-link");

// Toggle between forms
registerLink.onclick = (e) => {
  e.preventDefault();
  wrapper.classList.add("active");
};

loginLink.onclick = (e) => {
  e.preventDefault();
  wrapper.classList.remove("active");
};

// Toggle password visibility
function togglePassword(icon) {
  const input = icon.parentElement.querySelector(
    'input[type="password"], input[type="text"]'
  );
  const isPassword = input.type === "password";

  input.type = isPassword ? "text" : "password";
  icon.setAttribute("data-feather", isPassword ? "eye-off" : "eye");
  feather.replace();
}

// Initialize Feather Icons
feather.replace();

// Register Form Handler
document.getElementById("registerForm").addEventListener("submit", async function (e) {
    e.preventDefault();
  
    const submitBtn = this.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Processing...";
  
    try {
      const username = this.querySelector('input[name="username"]').value.trim();
      const email = this.querySelector('input[name="email"]').value.trim();
      const password = this.querySelector('input[name="password"]').value.trim();
  
      // Debug: Tampilkan nilai yang diambil
      console.log("Username:", username);
      console.log("Email:", email);
      console.log("Password:", password);
  
      if (!username || !email || !password) {
        throw new Error("Semua field harus diisi");
      }
  
      const response = await fetch("http://localhost:3000/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, email, password }),
      });
  
      const result = await response.json();
  
      if (!response.ok) {
        throw new Error(result.error || "Registrasi gagal");
      }
  
      alert("Registrasi berhasil! Silakan login.");
      wrapper.classList.remove("active");
      this.reset();
    } catch (error) {
      console.error("Registration Error:", error);
      alert(error.message || "Registrasi gagal. Silakan coba lagi.");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });

// Login Form Handler
document.getElementById("loginForm").addEventListener("submit", async function (e) {
  e.preventDefault();

  const submitBtn = this.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = "Logging in...";

  try {
    const username = this.querySelector('input[name="username"]').value.trim();
    const password = this.querySelector('input[name="password"]').value.trim();

    // Validasi input
    if (!username || !password) {
      throw new Error("Username dan password harus diisi");
    }

    // Kirim data ke server
    const response = await fetch("http://localhost:3000/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    });

    const result = await response.json();

    // Jika respon gagal (status bukan 2xx)
    if (!response.ok) {
      throw new Error(result.error || "Login gagal");
    }

    // Simpan user ke localStorage
    localStorage.setItem("currentUser", JSON.stringify(result.user));

    // Redirect berdasarkan role
    switch (result.user.role) {
      case "admin":
        window.location.href = "html/admin.html";
        break;
      case "dokter":
        window.location.href = "html/dokter.html";
        break;
      case "resepsionis":
        window.location.href = "html/resepsionis.html";
        break;
      case "pasien":
        window.location.href = "html/pasien.html";
        break;
      default:
        alert("Role pengguna tidak dikenali");
        break;
    }

  } catch (error) {
    console.error("Login Error:", error);
    alert(error.message || "Terjadi kesalahan saat login.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }
});

