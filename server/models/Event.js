const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    eventCode: {
      type: String,
      required: [true, "Event code is required"],
      unique: true, // DB-level guard against race conditions
      set: (v) => (typeof v === "string" ? v.trim().toUpperCase() : v), // "ab12" == "AB12"
    },
    name: { type: String, required: [true, "Name is required"], trim: true },
    venue: { type: String, required: [true, "Venue is required"], trim: true },
    category: {
      type: String,
      required: true,
      enum: ["concert", "conference", "sports", "theatre"],
    },
    date: { type: Date, required: [true, "Date and time are required"] },
    ticketPrice: { type: Number, required: true, min: 0 },
    seatsAvailable: {
      type: Number,
      required: true,
      min: 0, // second guard against going negative
      validate: { validator: Number.isInteger, message: "Seats must be a whole number" },
    },
    // TODO (optional): totalSeats, if you want to cap cancellations / block seat reductions
  },
  { timestamps: true }
);

// Search support
eventSchema.index({ name: "text", venue: "text" });
eventSchema.index({ category: 1 });
eventSchema.index({ date: 1 });
eventSchema.index({ ticketPrice: 1 });

module.exports = mongoose.model("Event", eventSchema);