const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const path = require("path");
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
const Student = mongoose.model("Student", {
    name: String,
    email: String,
    phone: String,
    password: String
});
app.post("/api/students", async (req, res) => {
    const { name, email, phone, password } = req.body ?? {};
    const fields = [name, email, phone, password];

    if (fields.some((value) => typeof value !== "string" || !value.trim())) {
        return res.status(400).json({ message: "Please fill in all fields." });
    }

    try {
        const hash = await bcrypt.hash(password, 10);
        await Student.create({ name, email, phone, password: hash });
        return res.status(201).json({ message: "Login successful!" });
    } catch (error) {
        console.error("Failed to save student:", error);
        return res.status(500).json({ message: "Unable to log in right now. Please try again." });
    }
});
// MongoDB Atlas connection string, e.g.
// mongodb+srv://<user>:<password>@<cluster>.mongodb.net/student
// Set it as the MONGODB_URI environment variable (never hardcode credentials).
const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
    console.error("MONGODB_URI is not set. Export your Atlas connection string first.");
    process.exit(1);
}
mongoose.connect(MONGODB_URI)
.then(() => console.log("MongoDB Atlas Connected"))
.catch((error) => console.log(error));
if (!process.env.VERCEL) {
    app.listen(3000, () => {
        console.log("Server running on port 3000");
    });
}

module.exports = app;
