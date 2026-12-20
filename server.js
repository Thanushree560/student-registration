const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const app = express();
app.use(express.json());
app.use(express.static("public"));
mongoose.connect("mongodb://127.0.0.1:27017/studentDB")
.then(() => console.log("MongoDB Connected Successfully"))
.catch((error) => console.log(error));
app.listen(3000, () => {
    console.log("Server running on port 3000");
});
