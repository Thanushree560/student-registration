
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const path = require("path");

const app = express();

app.use(express.json());

// Homepage
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// CSS file
app.get("/index.css", (req, res) => {
    res.sendFile(path.join(__dirname, "index.css"));
});

// JavaScript file
app.get("/script.js", (req, res) => {
    res.sendFile(path.join(__dirname, "script.js"));
});

// Student model
const Student = mongoose.model("Student", {
    name: String,
    email: String,
    phone: String,
    password: String
});

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured");
}

let connectionPromise = null;

async function connectDB() {
    if (mongoose.connection.readyState === 1) {
        return;
    }

    if (!connectionPromise) {
        connectionPromise = mongoose.connect(MONGODB_URI, {
            serverSelectionTimeoutMS: 10000
        })
        .then(() => {
            console.log("MongoDB Atlas Connected");
        })
        .catch(error => {
            console.error("MongoDB Connection Error:", error.message);
            throw error;
        })
        .finally(() => {
            connectionPromise = null;
        });
    }

    await connectionPromise;

    if (mongoose.connection.readyState !== 1) {
        throw new Error("MongoDB connection is not ready");
    }
}

// Register student API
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

// Local server
if (!process.env.VERCEL) {
    app.listen(3000, () => {
        console.log("Server running on port 3000");
    });
}

// Export app for Vercel
module.exports = app;
