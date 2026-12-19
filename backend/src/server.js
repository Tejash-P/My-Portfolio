const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const app = express();
const port = process.env.PORT || 5000;
const allowedOrigins = new Set([
    "http://localhost:5500",
    "http://127.0.0.1:5500",
    ...(process.env.FRONTEND_ORIGIN || "")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean),
]);

app.use(cors({
    origin: (origin, callback) => callback(null, !origin || allowedOrigins.has(origin)),
}));
app.use(express.json({ limit: "10kb" }));

if (!process.env.VERCEL) {
    app.use(express.static(path.join(__dirname, "..", "..", "frontend")));
}

function createMailer() {
    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
        return null;
    }

    return nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.GMAIL_USER,
            pass: process.env.GMAIL_APP_PASSWORD.replace(/\s/g, ""),
        },
    });
}

app.get("/", (req, res) => {
    res.json({
        message: "Backend is working!"
    });
});
app.get("/api/test", (req, res) => {
    res.json({
        success: true,
        message: "Frontend successfully connected to backend!"
    });
});

app.post("/api/messages", async (req, res) => {
    const { name, email, message } = req.body;

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
        res.status(400).json({ success: false, message: "All fields are required." });
        return;
    }

    try {
        const mailer = createMailer();

        if (!mailer) {
            res.status(503).json({
                success: false,
                message: "Email service is not configured yet.",
            });
            return;
        }

        await mailer.sendMail({
            from: process.env.GMAIL_USER,
            to: process.env.GMAIL_USER,
            replyTo: email.trim(),
            subject: `Portfolio message from ${name.trim()}`,
            text: `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`,
        });

        res.status(201).json({
            success: true,
            emailSent: true,
        });
    } catch (error) {
        console.error("Failed to save or send message:", error);
        res.status(500).json({ success: false, message: "Unable to send your message right now." });
    }
});

app.use((error, req, res, next) => {
    console.error("Unhandled API error:", error);
    const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500
        ? error.status
        : 500;
    const message = status === 413
        ? "Request body is too large."
        : status === 400
            ? "Invalid request body."
            : "Server error. Please try again later.";
    res.status(status).json({ success: false, message });
});

if (!process.env.VERCEL) {
    app.listen(port, () => {
        console.log(`Backend running at http://localhost:${port}`);
    });
}

module.exports = app;