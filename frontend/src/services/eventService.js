
import api from "./api";

const getAllEvents = () => {
  return api("/events/");
};

const searchEvents = (filters) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      params.append(key, value);
    }
  });

  return api(`/events/search?${params.toString()}`);
};

const createEvent = (eventData) => {
  return api("/events/", {
    method: "POST",
    body: JSON.stringify(eventData),
  });
};

const updateEvent = (id, eventData) => {
  return api(`/events/${id}`, {
    method: "PUT",
    body: JSON.stringify(eventData),
  });
};

const deleteEvent = (id) => {
  return api(`/events/${id}`, {
    method: "DELETE",
  });
};

const addSeats = (id, seats) => {
  return api(`/events/${id}/add-seats`, {
    method: "POST",
    body: JSON.stringify({ seats }),
  });
};

const eventService = {
  getAllEvents,
  searchEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  addSeats,
};

export default eventService;
