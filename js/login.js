// Get all form sections
const loginSection = document.getElementById("login-section");
const registerSection = document.getElementById("register");
const forgotSection = document.getElementById("forgot-section");
const resetSection = document.getElementById("reset-section");

// Function to display a particular section
function showSection(section) {
    loginSection.style.display = "none";
    registerSection.style.display = "none";
    forgotSection.style.display = "none";
    resetSection.style.display = "none";

    section.style.display = "block";
}

// Navigation links
document.getElementById("register-link").addEventListener("click", () => {
    showSection(registerSection);
});

document.getElementById("login-link").addEventListener("click", () => {
    showSection(loginSection);
});

document.getElementById("forgot-link").addEventListener("click", () => {
    showSection(forgotSection);
});

document.getElementById("back-to-login").addEventListener("click", () => {
    showSection(loginSection);
});

document.getElementById("reset-login-link").addEventListener("click", () => {
    showSection(loginSection);
});


// Login functionality
document.getElementById("login-form").addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("login-message");

    try {
        const response = await fetch("/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();
        message.textContent = data.message;

        if (response.ok) {
            window.location.href = data.redirect;
        }

    } catch (error) {
        console.error(error);
        message.textContent = "Unable to connect to the server.";
    }
});


// Registration functionality
document.getElementById("register-form").addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const password = document.getElementById("register-password").value;
    const message = document.getElementById("register-message");

    try {
        const response = await fetch("/api/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();
        message.textContent = data.message;

        if (response.ok) {
            document.getElementById("register-form").reset();
        }

    } catch (error) {
        console.error(error);
        message.textContent = "Unable to connect to the server.";
    }
});


// Forgot password functionality
document.getElementById("forgot-form").addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("forgot-email").value.trim();
    const message = document.getElementById("forgot-message");

    try {
        const response = await fetch("/api/forgot-password", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email })
        });

        const data = await response.json();
        message.textContent = data.message;

        // Open Reset Password form
        if (response.ok && data.token) {
            document.getElementById("reset-token").value = data.token;
            showSection(resetSection);
        }

    } catch (error) {
        console.error("Forgot Password Error:", error);
        message.textContent = "Unable to connect to the server.";
    }
});

// Reset password functionality
document.getElementById("reset-form").addEventListener("submit", async (event) => {
    event.preventDefault();

    const token = document.getElementById("reset-token").value.trim();
    const password = document.getElementById("new-password").value;
    const confirmPassword = document.getElementById("confirm-password").value;
    const message = document.getElementById("reset-message");

    if (password !== confirmPassword) {
        message.textContent = "Passwords do not match.";
        return;
    }

    try {
        const response = await fetch("/api/reset-password", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ token, password, confirmPassword })
        });

        const data = await response.json();
        message.textContent = data.message;



        if (response.ok) {
            document.getElementById("reset-form").reset();
        }

    } catch (error) {
        console.error(error);
        message.textContent = "Unable to connect to the server.";
    }
});