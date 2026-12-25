
const express = require("express");
const Database = require("better-sqlite3");
const bcrypt = require("bcrypt");
const crypto = require("crypto");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

const db = new Database("users.db");

// Create users table
db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
    )
`);

// Password reset tokens (temporary, stored in memory)
const resetTokens = new Map();

// REGISTER API
app.post("/api/register", async (req, res) => {
    try {
        const { name, email, password, confirmPassword } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                message: "Enter a valid email address"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters"
            });
        }

        if (confirmPassword !== undefined &&
            password !== confirmPassword) {
            return res.status(400).json({
                message: "Passwords do not match"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        db.prepare(`
            INSERT INTO users (name, email, password)
            VALUES (?, ?, ?)
        `).run(name.trim(), email.trim().toLowerCase(), hashedPassword);

        res.status(201).json({
            message: "Registration successful! Please sign in."
        });

    } catch (error) {
        if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
            return res.status(409).json({
                message: "This email is already registered."
            });
        }

        console.error(error);

        res.status(500).json({
            message: "Registration failed."
        });
    }
});

// LOGIN API
app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const user = db.prepare(
            "SELECT * FROM users WHERE email = ?"
        ).get(email.trim().toLowerCase());

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        res.json({
            message: "Login successful!",
            redirect: "index.html",
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Login failed."
        });
    }
});

// FORGOT PASSWORD API
app.post("/api/forgot-password", (req, res) => {
    try {
        console.log("Forgot Password API called");

        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Please enter your email address."
            });
        }

        const user = db.prepare(
            "SELECT id FROM users WHERE email = ?"
        ).get(email.trim().toLowerCase());

        if (!user) {
            return res.status(404).json({
                message: "No account found with this email address."
            });
        }

        const token = crypto.randomBytes(32).toString("hex");

        resetTokens.set(token, {
            userId: user.id,
            expires: Date.now() + 10 * 60 * 1000
        });

        console.log("Password reset token:", token);

        res.json({
            message: "Reset request created successfully.",
            token: token
        });

    } catch (error) {
        console.error("Forgot Password Error:", error);
        res.status(500).json({
            message: "Password reset request failed."
        });
    }
});

// RESET PASSWORD API
app.post("/api/reset-password", async (req, res) => {
    try {
        const { token, password, confirmPassword } = req.body;

        const reset = resetTokens.get(token);

        if (!reset || reset.expires < Date.now()) {
            return res.status(400).json({
                message: "Invalid or expired reset token."
            });
        }

        if (!password || password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters."
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                message: "Passwords do not match."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        db.prepare(
            "UPDATE users SET password = ? WHERE id = ?"
        ).run(hashedPassword, reset.userId);

        resetTokens.delete(token);

        res.json({
            message: "Password updated successfully. Please sign in."
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Password reset failed."
        });
    }
});

// START SERVER
app.listen(PORT, () => {
    console.log(`NovaMart server running at http://localhost:${PORT}`);
});
