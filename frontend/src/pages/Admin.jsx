
import { useEffect, useState } from "react";
import { useEvents } from "../context/EventContext";
import { useAuth } from "../context/AuthContext";

const categories = ["concert", "conference", "sports", "theatre"];

const categoryStyles = {
  concert: "from-purple-600 to-indigo-900",
  conference: "from-blue-600 to-cyan-900",
  sports: "from-orange-500 to-red-900",
  theatre: "from-pink-600 to-rose-900",
};

const initialForm = {
  name: "",
  venue: "",
  category: "concert",
  date: "",
  ticketPrice: "",
};

const getLocalDateTime = (date) => {
  const value = new Date(date);
  const offset = value.getTimezoneOffset() * 60000;

  return new Date(value.getTime() - offset).toISOString().slice(0, 16);
};

const Admin = () => {
  const { user } = useAuth();

  const {
    events,
    loading,
    error,
    fetchEvents,
    updateEvent,
    deleteEvent,
    addSeats,
  } = useEvents();

  const [activeModal, setActiveModal] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const [formData, setFormData] = useState(initialForm);
  const [additionalSeats, setAdditionalSeats] = useState("");

  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    fetchEvents();
  }, []);

  const openUpdateModal = (event) => {
    setSelectedEvent(event);

    setFormData({
      name: event.name,
      venue: event.venue,
      category: event.category,
      date: getLocalDateTime(event.date),
      ticketPrice: event.ticketPrice,
    });

    setActionError("");
    setActiveModal("update");
  };

  const openDeleteModal = (event) => {
    setSelectedEvent(event);
    setActionError("");
    setActiveModal("delete");
  };

  const openSeatsModal = (event) => {
    setSelectedEvent(event);
    setAdditionalSeats("");
    setActionError("");
    setActiveModal("seats");
  };

  const closeModal = () => {
    if (actionLoading) return;

    setActiveModal(null);
    setSelectedEvent(null);
    setActionError("");
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!selectedEvent || actionLoading) return;

    try {
      setActionLoading(true);
      setActionError("");
      setSuccessMessage("");

      await updateEvent(selectedEvent._id, {
        ...formData,
        ticketPrice: Number(formData.ticketPrice),
        date: new Date(formData.date).toISOString(),
      });

      setSuccessMessage("Event updated successfully.");
      closeAfterSuccess();
      await fetchEvents();
    } catch (err) {
      setActionError(err.message || "Unable to update event.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedEvent || actionLoading) return;

    try {
      setActionLoading(true);
      setActionError("");
      setSuccessMessage("");

      await deleteEvent(selectedEvent._id);

      setSuccessMessage("Event deleted successfully.");
      closeAfterSuccess();
      await fetchEvents();
    } catch (err) {
      setActionError(err.message || "Unable to delete event.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddSeats = async (e) => {
    e.preventDefault();

    const seats = Number(additionalSeats);

    if (!Number.isInteger(seats) || seats <= 0) {
      setActionError("Enter a positive whole number of seats.");
      return;
    }

    if (!selectedEvent || actionLoading) return;

    try {
      setActionLoading(true);
      setActionError("");
      setSuccessMessage("");

      await addSeats(selectedEvent._id, seats);

      setSuccessMessage(`${seats} seats added successfully.`);
      closeAfterSuccess();
      await fetchEvents();
    } catch (err) {
      setActionError(err.message || "Unable to add seats.");
    } finally {
      setActionLoading(false);
    }
  };

  const closeAfterSuccess = () => {
    setActiveModal(null);
    setSelectedEvent(null);
    setActionError("");
  };

  // Admin-only page
  if (user?.role !== "admin") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            Access Denied
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            You do not have permission to access the admin dashboard.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">

      {/* Header */}
      <section className="bg-[#071426] px-5 py-12 text-white sm:py-16">
        <div className="mx-auto max-w-7xl">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[3px] text-teal-400">
            Administration
          </p>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Event Management
          </h1>

          <p className="mt-3 text-slate-300">
            Manage events, update details and control seat availability.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:py-14">

        {/* Dashboard Stats */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Events</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              {events.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Upcoming Events</p>
            <h2 className="mt-2 text-3xl font-bold text-teal-600">
              {events.filter(
                (event) => new Date(event.date) > new Date()
              ).length}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Available Seats</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              {events.reduce(
                (total, event) => total + event.seatsAvailable,
                0
              )}
            </h2>
          </div>
        </div>

        {/* Success */}
        {successMessage && (
          <div className="mb-6 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {successMessage}

            <button
              onClick={() => setSuccessMessage("")}
              className="font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* Events Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              All Events
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Update, delete or add seats to existing events.
            </p>
          </div>

          <button
            onClick={fetchEvents}
            disabled={loading}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-16 text-center text-slate-500">
            Loading events...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center text-red-600">
            {error}

            <button
              onClick={fetchEvents}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && events.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <h3 className="text-xl font-bold text-slate-900">
              No events found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Events will appear here once created.
            </p>
          </div>
        )}

        {/* Event Cards */}
        {!loading && !error && events.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {events.map((event) => (
              <article
                key={event._id}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md"
              >
                {/* Category */}
                <div
                  className={`relative flex h-36 items-center justify-center bg-gradient-to-br ${
                    categoryStyles[event.category]
                  }`}
                >
                  <span className="text-5xl font-bold uppercase text-white/20">
                    {event.category.slice(0, 1)}
                  </span>

                  <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase text-slate-800">
                    {event.category}
                  </span>
                </div>

                {/* Details */}
                <div className="p-5">
                  <h3 className="truncate text-lg font-bold text-slate-900">
                    {event.name}
                  </h3>

                  <div className="mt-3 space-y-2 text-sm text-slate-500">
                    <p>{event.venue}</p>

                    <p>
                      {new Date(event.date).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>

                    <p>
                      Ticket price:{" "}
                      <span className="font-semibold text-slate-800">
                        ₹{event.ticketPrice}
                      </span>
                    </p>

                    <p>
                      Available seats:{" "}
                      <span className="font-semibold text-teal-700">
                        {event.seatsAvailable}
                      </span>
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <button
                      onClick={() => openUpdateModal(event)}
                      className="rounded-lg bg-blue-50 px-3 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                    >
                      Edit Event
                    </button>

                    <button
                      onClick={() => openDeleteModal(event)}
                      className="rounded-lg bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-100"
                    >
                      Delete
                    </button>

                    <button
                      onClick={() => openSeatsModal(event)}
                      className="col-span-2 rounded-lg bg-teal-50 px-3 py-2.5 text-sm font-semibold text-teal-700 hover:bg-teal-100"
                    >
                      + Add Seats
                    </button>
                  </div>
                </div>
              </article>
            ))}

          </div>
        )}
      </section>

      {/* Modal Overlay */}
      {activeModal && selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 px-4 py-6">

          <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">

            {/* Modal Header */}
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-600">
                  Event Management
                </p>

                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  {activeModal === "update" && "Update Event"}
                  {activeModal === "delete" && "Delete Event"}
                  {activeModal === "seats" && "Add Seats"}
                </h2>
              </div>

              <button
                onClick={closeModal}
                disabled={actionLoading}
                className="text-xl text-slate-400 hover:text-slate-700 disabled:opacity-40"
              >
                ✕
              </button>
            </div>

            {/* Update Event Form */}
            {activeModal === "update" && (
              <form onSubmit={handleUpdate} className="space-y-4">

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Event Name
                  </label>

                  <input
                    required
                    name="name"
                    value={formData.name}
                    onChange={handleFormChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Venue
                  </label>

                  <input
                    required
                    name="venue"
                    value={formData.venue}
                    onChange={handleFormChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Category
                  </label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleFormChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-teal-500"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Date and Time
                  </label>

                  <input
                    required
                    type="datetime-local"
                    name="date"
                    value={formData.date}
                    onChange={handleFormChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Ticket Price (₹)
                  </label>

                  <input
                    required
                    min="0"
                    type="number"
                    name="ticketPrice"
                    value={formData.ticketPrice}
                    onChange={handleFormChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-teal-500"
                  />
                </div>

                <p className="text-xs text-slate-400">
                  Use the Add Seats action to increase event capacity.
                </p>

                {actionError && (
                  <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {actionError}
                  </p>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={actionLoading}
                    className="flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="flex-1 rounded-lg bg-teal-600 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
                  >
                    {actionLoading ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            )}

            {/* Delete Confirmation */}
            {activeModal === "delete" && (
              <div>
                <p className="text-sm leading-relaxed text-slate-600">
                  Are you sure you want to delete{" "}
                  <span className="font-bold text-slate-900">
                    {selectedEvent.name}
                  </span>
                  ? This action cannot be undone.
                </p>

                {actionError && (
                  <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {actionError}
                  </p>
                )}

                <div className="mt-6 flex gap-3">
                  <button
                    onClick={closeModal}
                    disabled={actionLoading}
                    className="flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={handleDelete}
                    disabled={actionLoading}
                    className="flex-1 rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    {actionLoading ? "Deleting..." : "Confirm Delete"}
                  </button>
                </div>
              </div>
            )}

            {/* Add Seats Form */}
            {activeModal === "seats" && (
              <form onSubmit={handleAddSeats}>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">
                    Event
                  </p>

                  <p className="font-bold text-slate-900">
                    {selectedEvent.name}
                  </p>

                  <p className="mt-4 text-sm text-slate-500">
                    Currently available seats
                  </p>

                  <p className="text-2xl font-bold text-teal-700">
                    {selectedEvent.seatsAvailable}
                  </p>
                </div>

                <div className="mt-5">
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Number of additional seats
                  </label>

                  <input
                    required
                    type="number"
                    min="1"
                    step="1"
                    value={additionalSeats}
                    onChange={(e) => setAdditionalSeats(e.target.value)}
                    placeholder="Enter seats to add"
                    className="w-full rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-teal-500"
                  />
                </div>

                {Number(additionalSeats) > 0 &&
                  Number.isInteger(Number(additionalSeats)) && (
                    <div className="mt-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-800">
                      New available seats:{" "}
                      <strong>
                        {selectedEvent.seatsAvailable +
                          Number(additionalSeats)}
                      </strong>
                    </div>
                  )}

                {actionError && (
                  <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {actionError}
                  </p>
                )}

                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={actionLoading}
                    className="flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={
                      actionLoading ||
                      !Number.isInteger(Number(additionalSeats)) ||
                      Number(additionalSeats) <= 0
                    }
                    className="flex-1 rounded-lg bg-teal-600 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {actionLoading ? "Adding..." : "Add Seats"}
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}
    </main>
  );
};

export default Admin;
