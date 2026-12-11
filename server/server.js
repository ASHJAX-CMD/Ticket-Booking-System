const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongodb = require("./config/mongo");
dotenv.config();


const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

//database connection
mongodb();

// routes
app.get("/", (req, res) => {
    res.send("Backend server is running!");
});
app.use("/api/auth", require("./routes/auth"));
app.use("/api/events", require("./routes/events"));
app.use("/api/bookings", require("./routes/bookings"));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});