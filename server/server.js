const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongodb = require("./config/mongo");
const errorMiddleware = require("./middleware/errorHandler");
var cookieParser = require('cookie-parser');
dotenv.config();
const allowedOrigins = [
  "https://ticket-booking-system-plum.vercel.app",
  "http://localhost:5173", // keep local dev if needed
];

const app = express();
app.use(cookieParser());

// Middlewares
app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps or curl/Postman)
      if (!origin) return callback(null, true);

      const normalizedOrigin = origin.replace(/\/$/, "");
      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, origin); // echo exact origin without trailing slash
      }
      return callback(new Error("Not allowed by CORS"));
    },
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