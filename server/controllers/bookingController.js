const bookingService = require("../services/bookingService");

const bookTickets = async (req, res, next) => {
  try {
    // req.user comes from the protect middleware
    const booking = await bookingService.bookTickets(req.user.id, req.params.id, req.body.tickets);
    res.status(201).json(booking);
  } catch (err) {
    next(err);
  }
};

// TODO: myBookings
// TODO: cancelBooking

module.exports = { bookTickets };