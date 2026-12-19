
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const path = require("path");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/index.css", (req, res) => {
    res.sendFile(path.join(__dirname, "index.css"));
});

app.get("/script.js", (req, res) => {
    res.sendFile(path.join(__dirname, "script.js"));
});

const Student = mongoose.model("Student", {
    name: String,
    email: String,
    phone: String,
    password: String
});

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured");
}

let connectionPromise;

async function connectDB() {
    if (mongoose.connection.readyState === 1) {
        return;
    }

    if (mongoose.connection.readyState !== 2) {
        connectionPromise = null;
    }

    if (!connectionPromise) {
        connectionPromise = mongoose.connect(MONGODB_URI)
            .catch(error => {
                connectionPromise = null;
                throw error;
            });
    }

    await connectionPromise;
}

app.post("/api/students", async (req, res) => {
    const { name, email, phone, password } = req.body ?? {};

    const fields = [name, email, phone, password];

    if (fields.some(value =>
        typeof value !== "string" || !value.trim()
    )) {
        return res.status(400).json({
            message: "Please fill in all fields."
        });
    }

    try {
        await connectDB();

        const hash = await bcrypt.hash(password, 10);

        await Student.create({
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            password: hash
        });

        return res.status(201).json({
            message: "Registration successful!"
        });

    } catch (error) {
        console.error("Registration error:", error);

        return res.status(500).json({
            message: "Unable to register right now."
        });
    }
});

if (!process.env.VERCEL) {
    app.listen(3000, () => {
        console.log("Server running on port 3000");
    });
}

module.exports = app;
