 (() => {
  // Interactive bright Antigravity floating particles
  const canvas = document.getElementById("antigravity-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    const mouse = { x: -9999, y: -9999 };
    const particles = [];
    const PARTICLE_COUNT = 28;
    const palette = [
      "rgba(37, 99, 235, 0.22)",
      "rgba(79, 70, 229, 0.2)",
      "rgba(14, 165, 233, 0.24)",
      "rgba(16, 185, 129, 0.2)"
    ];

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function createParticle(randomY = true) {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 12,
        r: Math.random() * 2.8 + 1.5,
        vy: -(Math.random() * 0.4 + 0.18),
        vx: (Math.random() - 0.5) * 0.22,
        color: palette[Math.floor(Math.random() * palette.length)]
      };
    }

    function initParticles() {
      particles.length = 0;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push(createParticle(true));
      }
    }

    function animateParticles() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 105 && dist > 0) {
          const force = (105 - dist) / 105;
          p.x += (dx / dist) * force * 1.6;
          p.y += (dy / dist) * force * 1.6;
        }
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -16) {
          particles[i] = createParticle(false);
          continue;
        }
        if (p.x < -16) p.x = width + 16;
        if (p.x > width + 16) p.x = -16;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
      requestAnimationFrame(animateParticles);
    }

    resize();
    initParticles();
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      animateParticles();
      window.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      });
    }
    window.addEventListener("resize", () => {
      resize();
      initParticles();
    });
  }

  const authCard = document.querySelector(".auth-card");
  const authTabs = document.querySelector(".auth-tabs");
  const tabLogin = document.getElementById("tab-login");
  const tabRegister = document.getElementById("tab-register");
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  const statusBanner = document.getElementById("status-banner");
  const googleOAuthBtn = document.getElementById("google-oauth-btn");
  const forgotPasswordBtn = document.getElementById("forgot-password-btn");
  const registerPasswordInput = document.getElementById("register-password");
  const strengthBars = document.querySelectorAll("#strength-meter .s-bar");
  const strengthLabel = document.getElementById("strength-label");

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function triggerShake() {
    authCard.classList.remove("shake");
    void authCard.offsetWidth;
    authCard.classList.add("shake");
  }

  function showStatus(message, type = "info") {
    statusBanner.textContent = message;
    statusBanner.className = `status-banner ${type}`;
  }

  function clearStatus() {
    statusBanner.textContent = "";
    statusBanner.className = "status-banner hidden";
  }

  function setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (message) {
      input.classList.add("invalid");
      errorEl.textContent = message;
    } else {
      input.classList.remove("invalid");
      errorEl.textContent = "";
    }
  }

  function switchMode(mode) {
    clearStatus();
    const isLogin = mode === "login";

    authTabs.classList.toggle("register-active", !isLogin);
    tabLogin.classList.toggle("active", isLogin);
    tabLogin.setAttribute("aria-selected", String(isLogin));
    tabRegister.classList.toggle("active", !isLogin);
    tabRegister.setAttribute("aria-selected", String(!isLogin));

    loginForm.classList.toggle("hidden", !isLogin);
    registerForm.classList.toggle("hidden", isLogin);
  }

  tabLogin.addEventListener("click", () => switchMode("login"));
  tabRegister.addEventListener("click", () => switchMode("register"));

  // Toggle password visibility
  document.querySelectorAll(".toggle-password").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.target);
      const isPassword = target.type === "password";
      target.type = isPassword ? "text" : "password";
      btn.textContent = isPassword ? "Hide" : "Show";
      btn.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
    });
  });

  // Live Password Strength Meter
  function evaluateStrength(password) {
    if (!password) return 0;
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
  }

  if (registerPasswordInput) {
    registerPasswordInput.addEventListener("input", () => {
      const level = evaluateStrength(registerPasswordInput.value);
      const colors = ["#e5e7eb", "#ef4444", "#f59e0b", "#3b82f6", "#16a34a"];
      const labels = ["Strength", "Weak", "Fair", "Good", "Strong"];

      strengthBars.forEach((bar, idx) => {
        bar.style.backgroundColor = idx < level ? colors[level] : colors[0];
      });
      strengthLabel.textContent = labels[level];
      strengthLabel.style.color = level > 0 ? colors[level] : "#6b7280";
    });
  }

  // Check URL parameters for OAuth denial or logout messages (matches Spring Security redirects)
  const params = new URLSearchParams(window.location.search);
  if (params.get("error") === "access_denied") {
    showStatus("Google OAuth permission was denied. Please authorize read-only access to scan Gmail accounts.", "error");
  } else if (params.get("logout") !== null) {
    showStatus("You have been signed out safely.", "success");
  }

  // Handle Sign In submission
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearStatus();

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;
    let valid = true;

    if (!EMAIL_REGEX.test(email)) {
      setFieldError("login-email", "login-email-error", "Enter a valid email address.");
      valid = false;
    } else {
      setFieldError("login-email", "login-email-error", "");
    }

    if (password.length < 6) {
      setFieldError("login-password", "login-password-error", "Password must be at least 6 characters.");
      valid = false;
    } else {
      setFieldError("login-password", "login-password-error", "");
    }

    if (!valid) {
      triggerShake();
      return;
    }

    const submitBtn = document.getElementById("login-submit");
    submitBtn.disabled = true;
    submitBtn.innerHTML = "<span>Signing in...</span>";

    try {
      // Connect to your Spring Boot backend endpoint (e.g., POST /api/auth/login)
      // const response = await fetch("/api/auth/login", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({ email, password, rememberMe: document.getElementById("remember-me").checked })
      // });
      // if (!response.ok) throw new Error("Invalid email or password.");

      await new Promise((resolve) => setTimeout(resolve, 450));
      sessionStorage.setItem("dfs_user_email", email);
      window.location.href = "dashboard.html";
    } catch (err) {
      showStatus(err.message || "Unable to sign in. Please try again.", "error");
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<span>Continue</span><span class="btn-arrow" aria-hidden="true">&rarr;</span>';
    }
  });

  // Handle Account Registration submission
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearStatus();

    const fullName = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const password = registerPasswordInput.value;
    let valid = true;

    if (fullName.length < 2) {
      setFieldError("register-name", "register-name-error", "Enter your full name.");
      valid = false;
    } else {
      setFieldError("register-name", "register-name-error", "");
    }

    if (!EMAIL_REGEX.test(email)) {
      setFieldError("register-email", "register-email-error", "Enter a valid email address.");
      valid = false;
    } else {
      setFieldError("register-email", "register-email-error", "");
    }

    if (password.length < 8) {
      setFieldError("register-password", "register-password-error", "Use at least 8 characters.");
      valid = false;
    } else {
      setFieldError("register-password", "register-password-error", "");
    }

    if (!valid) {
      triggerShake();
      return;
    }

    const submitBtn = document.getElementById("register-submit");
    submitBtn.disabled = true;
    submitBtn.innerHTML = "<span>Creating account...</span>";

    try {
      // Connect to your Spring Boot backend endpoint (e.g., POST /api/auth/register)
      await new Promise((resolve) => setTimeout(resolve, 450));
      switchMode("login");
      document.getElementById("login-email").value = email;
      showStatus("Account created! Sign in to continue to your dashboard.", "success");
    } catch (err) {
      showStatus(err.message || "Registration failed. Please try again.", "error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<span>Create account</span><span class="btn-arrow" aria-hidden="true">&rarr;</span>';
    }
  });

  // Handle Google OAuth 2.0 Sign-In Modal
  const googleModal = document.getElementById("google-modal");
  const googleModalClose = document.getElementById("google-modal-close");
  const googleCancelBtn = document.getElementById("google-cancel-btn");
  const googleAllowBtn = document.getElementById("google-allow-btn");
  const googleCustomEmail = document.getElementById("google-custom-email");
  const googleEmailError = document.getElementById("google-email-error");
  const accountOptions = document.querySelectorAll(".account-option");
  let selectedGoogleEmail = "";

  function openGoogleModal() {
    selectedGoogleEmail = "";
    accountOptions.forEach((opt) => opt.classList.remove("selected"));
    googleCustomEmail.value = "";
    googleEmailError.textContent = "";
    googleModal.classList.remove("hidden");
  }

  function closeGoogleModal() {
    googleModal.classList.add("hidden");
  }

  googleOAuthBtn.addEventListener("click", () => {
    clearStatus();
    // For Spring Security OAuth2 Client, redirect instead:
    // window.location.href = "/oauth2/authorization/google";
    openGoogleModal();
  });

  accountOptions.forEach((opt) => {
    opt.addEventListener("click", () => {
      accountOptions.forEach((o) => o.classList.remove("selected"));
      opt.classList.add("selected");
      selectedGoogleEmail = opt.dataset.email;
      googleCustomEmail.value = "";
      googleEmailError.textContent = "";
    });
  });

  googleCustomEmail.addEventListener("input", () => {
    if (googleCustomEmail.value.trim()) {
      accountOptions.forEach((o) => o.classList.remove("selected"));
      selectedGoogleEmail = "";
    }
    googleEmailError.textContent = "";
  });

  googleModalClose.addEventListener("click", closeGoogleModal);

  googleCancelBtn.addEventListener("click", () => {
    closeGoogleModal();
    showStatus("Google sign-in was cancelled. No account access was granted.", "info");
  });

  googleAllowBtn.addEventListener("click", () => {
    const custom = googleCustomEmail.value.trim();
    const chosenEmail = custom || selectedGoogleEmail;

    if (!EMAIL_REGEX.test(chosenEmail)) {
      googleEmailError.textContent = "Select a Google account above or enter a valid Gmail address.";
      return;
    }

    sessionStorage.setItem("dfs_user_email", chosenEmail);
    closeGoogleModal();
    window.location.href = "dashboard.html";
  });

  forgotPasswordBtn.addEventListener("click", () => {
    const email = document.getElementById("login-email").value.trim();
    if (EMAIL_REGEX.test(email)) {
      showStatus(`If an account exists for ${email}, a password reset link will be sent.`, "info");
    } else {
      showStatus("Enter your email address above first, then click Forgot password.", "info");
    }
  });
})();
