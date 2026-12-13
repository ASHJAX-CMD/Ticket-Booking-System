import { createContext, useContext, useState } from "react";
import bookingService from "../services/bookingService";

const BookingContext = createContext(null);

export const BookingProvider = ({ children }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch logged-in user's bookings
  const fetchMyBookings = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await bookingService.getMyBookings();

      setBookings(data);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Book tickets
  const bookTickets = async (eventId, tickets) => {
    try {
      setError(null);

      const newBooking = await bookingService.bookTickets(eventId, tickets);

      setBookings((prevBookings) => [...prevBookings, newBooking]);

      return newBooking;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Cancel booking
  const cancelBooking = async (bookingId) => {
    try {
      setError(null);

      const result = await bookingService.cancelBooking(bookingId);

      setBookings((prevBookings) =>
        prevBookings.filter((booking) => booking._id !== bookingId)
      );

      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const value = {
    bookings,
    loading,
    error,
    fetchMyBookings,
    bookTickets,
    cancelBooking,
  };

  return (
    <BookingContext.Provider value={value}>
      {children}
    </BookingContext.Provider>
  );
};

export const useBookings = () => {
  const context = useContext(BookingContext);

  if (!context) {
    throw new Error("useBookings must be used inside BookingProvider");
  }

  return context;
};