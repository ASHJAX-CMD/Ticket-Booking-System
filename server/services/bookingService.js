const Event = require("../models/Event");
const Booking = require("../models/Booking");
const AppError = require("../utils/AppError");


const validateObjectId = (id) => {
    if (!/^[a-fA-F0-9]{24}$/.test(id)) {
        throw new AppError("Invalid event ID", 400);
    }
};

const bookTickets = async (userId, eventId, tickets) => {
     validateObjectId(eventId);

  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new AppError("tickets must be a whole number of at least 1", 400);
  }

  const now = new Date();

  // Step 1: check the rules AND take the seats in ONE atomic update.
  // If two people go for the last seats at once, only one of them matches.
  const event = await Event.findOneAndUpdate(
    { _id: eventId, date: { $gt: now }, seatsAvailable: { $gte: tickets } },
    { $inc: { seatsAvailable: -tickets } },
    { new: true } // returns the event AFTER the decrement, so ticketPrice is what we charge
  );

  if (!event) {
    // Nothing matched. Find out why, so the error message is clear. Seats were not changed.
    const existing = await Event.findById(eventId);
    if (!existing) throw new AppError("Event not found", 404);
    if (existing.date <= now) throw new AppError("This event has already started or passed", 400);
    throw new AppError(`Not enough seats available (${existing.seatsAvailable} left)`, 400);
  }

  // Step 2: record the booking. Total price is locked in at booking time.
  try {
    return await Booking.create({
      user: userId,
      event: event._id,
      tickets,
      totalPrice: event.ticketPrice * tickets,
    });
  } catch (err) {
    // The seats were already taken, so give them back before failing
    await Event.updateOne({ _id: event._id }, { $inc: { seatsAvailable: tickets } });
    throw err;
  }
};

// TODO: myBookings(userId)
// TODO: cancelBooking(userId, bookingId)

module.exports = { bookTickets };