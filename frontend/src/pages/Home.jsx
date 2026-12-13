
import { useEffect, useState } from "react";
import { useEvents } from "../context/EventContext";
import { useBookings } from "../context/BookingContext";

const categoryStyles = {
  concert: "from-purple-600 to-indigo-900",
  conference: "from-blue-600 to-cyan-900",
  sports: "from-orange-500 to-red-900",
  theatre: "from-pink-600 to-rose-900",
};

const Home = () => {
  const { events, loading, error, fetchEvents } = useEvents();
  const { bookTickets } = useBookings();

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [ticketCount, setTicketCount] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    fetchEvents();
  }, []);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const formatCategory = (category) =>
    category.charAt(0).toUpperCase() + category.slice(1);

  // Open confirmation modal
  const openBookingModal = (event) => {
    setSelectedEvent(event);
    setTicketCount(1);
    setBookingError("");
    setSuccessMessage("");
  };

  // Close confirmation modal
  const closeBookingModal = () => {
    if (bookingLoading) return;

    setSelectedEvent(null);
    setTicketCount(1);
    setBookingError("");
  };

  // Increase ticket count
  const increaseTickets = () => {
    setTicketCount((prev) =>
      Math.min(selectedEvent.seatsAvailable, prev + 1)
    );
  };

  // Decrease ticket count
  const decreaseTickets = () => {
    setTicketCount((prev) => Math.max(1, prev - 1));
  };

  // Confirm booking
  const handleBooking = async () => {
    if (!selectedEvent || bookingLoading) return;

    try {
      setBookingLoading(true);
      setBookingError("");
      setSuccessMessage("");

      await bookTickets(selectedEvent._id, ticketCount);

      setSuccessMessage(
        `Successfully booked ${ticketCount} ticket(s) for ${selectedEvent.name}.`
      );

      setSelectedEvent(null);
      setTicketCount(1);

      // Refresh events to get updated seat availability
      try {
        await fetchEvents();
      } catch (refreshError) {
        console.error("Could not refresh events:", refreshError);
      }
    } catch (err) {
      setBookingError(err.message || "Booking failed. Please try again.");
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50">

      {/* Hero */}
      <section className="bg-[#071426] px-5 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[3px] text-teal-400">
            Discover something new
          </p>

          <h1 className="max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">
            Find events.
            <span className="text-teal-400"> Make memories.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            From live concerts to conferences, discover experiences
            happening around you.
          </p>
        </div>
      </section>

      {/* Events */}
      <section className="mx-auto max-w-7xl px-5 py-12 sm:py-16">

        <div className="mb-8 flex items-end justify-between gap-3">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-teal-600">
              Explore
            </p>

            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Upcoming Events
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Find your next unforgettable experience.
            </p>
          </div>

          {!loading && !error && (
            <span className="rounded-full bg-teal-50 px-4 py-2 text-sm font-medium text-teal-700">
              {events.length} Events
            </span>
          )}
        </div>

        {/* Booking Success */}
        {successMessage && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <p>{successMessage}</p>

            <button
              onClick={() => setSuccessMessage("")}
              className="font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-2xl bg-white"
              >
                <div className="h-48 bg-slate-200" />
                <div className="space-y-3 p-5">
                  <div className="h-4 w-1/3 rounded bg-slate-200" />
                  <div className="h-5 w-3/4 rounded bg-slate-200" />
                  <div className="h-4 w-1/2 rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-red-600">{error}</p>

            <button
              onClick={fetchEvents}
              className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && events.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
            <h3 className="text-xl font-bold text-slate-900">
              No upcoming events
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Check back later for new events.
            </p>
          </div>
        )}

        {/* Event Cards */}
        {!loading && !error && events.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            {events.map((event) => {
              const isPastEvent =
                new Date(event.date).getTime() <= Date.now();

              const isSoldOut = event.seatsAvailable <= 0;

              return (
                <article
                  key={event._id}
                  className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  {/* Category Visual */}
                  <div
                    className={`relative flex h-48 items-center justify-center bg-gradient-to-br ${
                      categoryStyles[event.category]
                    }`}
                  >
                    <span className="text-5xl font-bold uppercase text-white/20">
                      {event.category.slice(0, 1)}
                    </span>

                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold uppercase text-slate-800">
                      {formatCategory(event.category)}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="p-5">

                    <h3 className="truncate text-lg font-bold text-slate-900">
                      {event.name}
                    </h3>

                    <div className="mt-3 space-y-2 text-sm text-slate-500">
                      <p>
                        <span className="mr-2 text-teal-600">◷</span>
                        {formatDate(event.date)}
                      </p>

                      <p className="truncate">
                        <span className="mr-2 text-teal-600">⌖</span>
                        {event.venue}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <div>
                        <p className="text-xs text-slate-400">
                          Ticket price
                        </p>

                        <p className="text-lg font-bold text-slate-900">
                          ₹{event.ticketPrice}
                        </p>
                      </div>

                      <span className="rounded-lg bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-700">
                        {event.seatsAvailable} seats left
                      </span>
                    </div>

                    {/* Booking Button */}
                    <div className="mt-5">
                      {isPastEvent ? (
                        <button
                          disabled
                          className="w-full cursor-not-allowed rounded-lg bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-400"
                        >
                          Event Ended
                        </button>
                      ) : isSoldOut ? (
                        <button
                          disabled
                          className="w-full cursor-not-allowed rounded-lg bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-400"
                        >
                          Sold Out
                        </button>
                      ) : (
                        <button
                          onClick={() => openBookingModal(event)}
                          className="w-full rounded-lg bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
                        >
                          Book Now
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}

          </div>
        )}
      </section>

      {/* Booking Confirmation Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-6">

          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

            {/* Modal Header */}
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-600">
                  Booking Confirmation
                </p>

                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  Confirm your booking
                </h2>
              </div>

              <button
                onClick={closeBookingModal}
                disabled={bookingLoading}
                className="text-xl text-slate-400 hover:text-slate-700 disabled:opacity-40"
              >
                ✕
              </button>
            </div>

            {/* Event Details */}
            <div className="mt-6 rounded-xl bg-slate-50 p-4">
              <h3 className="font-bold text-slate-900">
                {selectedEvent.name}
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {formatDate(selectedEvent.date)} · {selectedEvent.venue}
              </p>
            </div>

            {/* Ticket Quantity */}
            <div className="mt-6">
              <p className="mb-3 text-sm font-semibold text-slate-700">
                Number of tickets
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={decreaseTickets}
                  disabled={ticketCount <= 1 || bookingLoading}
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  −
                </button>

                <span className="w-6 text-center text-sm font-semibold text-slate-900">
                  {ticketCount}
                </span>

                <button
                  onClick={increaseTickets}
                  disabled={
                    ticketCount >= selectedEvent.seatsAvailable ||
                    bookingLoading
                  }
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  +
                </button>

                <span className="ml-2 text-xs text-slate-400">
                  {selectedEvent.seatsAvailable} available
                </span>
              </div>
            </div>

            {/* Price Details */}
            <div className="mt-6 space-y-3 border-t border-slate-200 pt-4">
              <div className="flex justify-between text-sm text-slate-500">
                <span>Price per ticket</span>
                <span>₹{selectedEvent.ticketPrice}</span>
              </div>

              <div className="flex justify-between text-sm text-slate-500">
                <span>Tickets</span>
                <span>{ticketCount}</span>
              </div>

              <div className="flex justify-between border-t border-slate-100 pt-3">
                <span className="font-semibold text-slate-900">
                  Total amount
                </span>

                <span className="text-xl font-bold text-teal-700">
                  ₹{selectedEvent.ticketPrice * ticketCount}
                </span>
              </div>
            </div>

            {/* Booking Error */}
            {bookingError && (
              <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {bookingError}
              </div>
            )}

            {/* Actions */}
            <div className="mt-6 flex gap-3">
              <button
                onClick={closeBookingModal}
                disabled={bookingLoading}
                className="flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleBooking}
                disabled={bookingLoading}
                className="flex-1 rounded-lg bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {bookingLoading ? "Booking..." : "Confirm Booking"}
              </button>
            </div>

          </div>
        </div>
      )}
    </main>
  );
};

export default Home;
