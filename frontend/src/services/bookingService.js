
import api from "./api";

const getMyBookings = () => {
  return api("/bookings/me");
};

const bookTickets = (eventId, tickets) => {
  return api(`/events/${eventId}/book`, {
    method: "POST",
    body: JSON.stringify({ tickets }),
  });
};

const cancelBooking = (bookingId) => {
  return api(`/bookings/${bookingId}/cancel`, {
    method: "POST",
  });
};

const bookingService = {
  getMyBookings,
  bookTickets,
  cancelBooking,
};

export default bookingService;
