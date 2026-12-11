const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongodb = require("./config/mongo");
dotenv.config();
mongodb();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
    res.send("Backend server is running!");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});