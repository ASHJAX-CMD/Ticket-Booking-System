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

const myBookings = async (req, res, next) => {
  try {
    res.status(200).json(await bookingService.myBookings(req.user.id));
  } catch (err) {
    next(err);
  }
};

const cancelBooking = async (req, res, next) => {
  try {
    res.status(200).json(await bookingService.cancelBooking(req.user.id, req.params.id));
  } catch (err) {
    next(err);
  }
};

module.exports = { bookTickets, myBookings, cancelBooking };