
import { useEffect, useState } from "react";
import { useBookings } from "../context/BookingContext";

const MyBookings = () => {
  const {
    bookings,
    loading,
    error,
    fetchMyBookings,
    cancelBooking,
  } = useBookings();

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    fetchMyBookings();
  }, []);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const handleCancel = async () => {
    if (!selectedBooking || cancelling) return;

    try {
      setCancelling(true);
      setCancelError("");
      setSuccessMessage("");

      await cancelBooking(selectedBooking._id);

      setSuccessMessage("Your booking has been cancelled successfully.");
      setSelectedBooking(null);
    } catch (err) {
      setCancelError(err.message || "Unable to cancel booking.");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <section className="bg-[#071426] px-5 py-12 text-white sm:py-16">
        <div className="mx-auto max-w-7xl">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[3px] text-teal-400">
            Your experiences
          </p>

          <h1 className="text-3xl font-bold sm:text-4xl">
            My Bookings
          </h1>

          <p className="mt-3 text-slate-300">
            Manage your event tickets and reservations.
          </p>
        </div>
      </section>

      {/* Booking List */}
      <section className="mx-auto max-w-7xl px-5 py-10 sm:py-14">

        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {successMessage}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="grid gap-5 md:grid-cols-2">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-2xl bg-white p-6"
              >
                <div className="h-5 w-1/2 rounded bg-slate-200" />
                <div className="mt-4 h-4 w-3/4 rounded bg-slate-200" />
                <div className="mt-3 h-4 w-1/3 rounded bg-slate-200" />
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-red-600">{error}</p>

            <button
              onClick={fetchMyBookings}
              className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && bookings.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
            <div className="text-4xl">🎟️</div>

            <h2 className="mt-4 text-xl font-bold text-slate-900">
              No bookings yet
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              You haven't booked any events yet.
            </p>
          </div>
        )}

        {/* Bookings */}
        {!loading && !error && bookings.length > 0 && (
          <>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                Your Reservations
              </h2>

              <span className="rounded-full bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-700">
                {bookings.length} Bookings
              </span>
            </div>

            <div className="grid gap-6 md:grid-cols-2">

              {bookings.map((booking) => {
                const event = booking.event;
                const isConfirmed = booking.status === "confirmed";

                return (
                  <article
                    key={booking._id}
                    className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md"
                  >
                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-teal-600">
                          Event Reservation
                        </p>

                        <h3 className="mt-1 text-lg font-bold text-slate-900">
                          {event?.name || "Event unavailable"}
                        </h3>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                          isConfirmed
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {booking.status}
                      </span>
                    </div>

                    {/* Card Details */}
                    <div className="space-y-4 p-5">

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-slate-400">
                            Event date
                          </p>

                          <p className="mt-1 text-sm font-semibold text-slate-800">
                            {event?.date ? formatDate(event.date) : "N/A"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-400">
                            Venue
                          </p>

                          <p className="mt-1 truncate text-sm font-semibold text-slate-800">
                            {event?.venue || "N/A"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-400">
                            Tickets
                          </p>

                          <p className="mt-1 text-sm font-semibold text-slate-800">
                            {booking.tickets}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-400">
                            Booked on
                          </p>

                          <p className="mt-1 text-sm font-semibold text-slate-800">
                            {formatDate(booking.bookedAt)}
                          </p>
                        </div>
                      </div>

                      {/* Total Price */}
                      <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                        <div>
                          <p className="text-xs text-slate-400">
                            Total amount
                          </p>

                          <p className="text-xl font-bold text-slate-900">
                            ₹{booking.totalPrice}
                          </p>
                        </div>

                        {isConfirmed && (
                          <button
                            onClick={() => {
                              setSelectedBooking(booking);
                              setCancelError("");
                            }}
                            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                          >
                            Cancel Booking
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}

            </div>
          </>
        )}
      </section>

      {/* Cancellation Confirmation Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

            <h2 className="text-xl font-bold text-slate-900">
              Cancel booking?
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              Are you sure you want to cancel your booking for{" "}
              <span className="font-semibold text-slate-800">
                {selectedBooking.event?.name || "this event"}
              </span>
              ?
            </p>

            <div className="mt-4 rounded-xl bg-slate-50 p-4">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Tickets</span>
                <span className="font-semibold text-slate-800">
                  {selectedBooking.tickets}
                </span>
              </div>

              <div className="mt-2 flex justify-between text-sm">
                <span className="text-slate-500">Total amount</span>
                <span className="font-semibold text-slate-800">
                  ₹{selectedBooking.totalPrice}
                </span>
              </div>
            </div>

            {cancelError && (
              <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {cancelError}
              </p>
            )}

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setSelectedBooking(null)}
                disabled={cancelling}
                className="flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Keep Booking
              </button>

              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="flex-1 rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cancelling ? "Cancelling..." : "Yes, Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default MyBookings;
