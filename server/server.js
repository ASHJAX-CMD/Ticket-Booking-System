const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongodb = require("./config/mongo");
const errorMiddleware = require("./middleware/errorHandler");
var cookieParser = require('cookie-parser');
dotenv.config();


const app = express();
app.use(cookieParser());

// Middlewares
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

//database connection
mongodb();

// routes
app.get("/", (req, res) => {
    res.send("Backend server is running!");
});
app.use("/api/auth", require("./routes/auth"));
app.use("/api/events", require("./routes/events"));
app.use("/api/bookings", require("./routes/booking"));
app.use(errorMiddleware);
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});