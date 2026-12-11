const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    tickets: {
      type: Number,
      required: true,
      min: 1,
      validate: { validator: Number.isInteger, message: "Tickets must be a whole number" },
    },
    totalPrice: { type: Number, required: true, min: 0 }, // ticketPrice at booking time * tickets
    status: { type: String, enum: ["confirmed", "cancelled"], default: "confirmed" },
    bookedAt: { type: Date, default: Date.now },
    cancelledAt: { type: Date },
  },
  { timestamps: true }
);

bookingSchema.index({ user: 1 }); // fast "my bookings"
bookingSchema.index({ event: 1 }); // bookings per event

module.exports = mongoose.model("Booking", bookingSchema);