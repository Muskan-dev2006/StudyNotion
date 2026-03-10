async function signup() {
    const name = document.getElementById("signup-name").value;
    const email = document.getElementById("signup-email").value;
    const password = document.getElementById("signup-pw").value;
    const role = document.getElementById("signup-role").value;

    if (!name || !email || !password) {
        showMsg("signup-msg", "please fill all fields", "error");
        return;
    }

    const response = await fetch(API_URL + "/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role })
    });

    const data = await response.json();

    if (!data.success) {
        showMsg("signup-msg", data.message, "error");
        return;
    }

    localStorage.setItem("otp-email", email);
    showPage("otp-page");
}

async function login() {
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-pw").value;

    if (!email || !password) {
        showMsg("login-msg", "please fill all fields", "error");
        return;
    }

    const response = await fetch(API_URL + "/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!data.success) {
        showMsg("login-msg", data.message, "error");
        return;
    }

    saveUser(data.data, data.token);
    updateNavbar();
    showPage("dashboard-page");
    loadDashboard();
}

async function verifyOtp() {
    const inputs = document.querySelectorAll(".otp-boxes input");
    let otp = "";
    inputs.forEach(input => {
        otp += input.value;
    });

    const email = localStorage.getItem("otp-email");

    if (otp.length < 4) {
        showMsg("otp-msg", "please enter the otp", "error");
        return;
    }

    const response = await fetch(API_URL + "/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp })
    });

    const data = await response.json();

    showMsg("otp-msg", "verified! please login", "success");
    setTimeout(() => {
        showPage("login-page");
    }, 1500);
}

async function forgotPassword() {
    const email = document.getElementById("forgot-email").value;

    if (!email) {
        showMsg("forgot-msg", "please enter your email", "error");
        return;
    }

    const response = await fetch(API_URL + "/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
    });

    const data = await response.json();

    if (!data.success) {
        showMsg("forgot-msg", data.message, "error");
        return;
    }

    showMsg("forgot-msg", data.message, "success");
}

function setupOtp() {
    const inputs = document.querySelectorAll(".otp-boxes input");
    inputs.forEach((input, i) => {
        input.addEventListener("input", () => {
            if (input.value && inputs[i + 1]) {
                inputs[i + 1].focus();
            }
        });
        input.addEventListener("keydown", (e) => {
            if (e.key === "Backspace" && !input.value && inputs[i - 1]) {
                inputs[i - 1].focus();
            }
        });
    });
}