import { createContext, useContext, useState } from "react";
import eventService from "../services/eventService";

const EventContext = createContext(null);

export const EventProvider = ({ children }) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all events
  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await eventService.getAllEvents();

      setEvents(data);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Search and filter events
  const searchEvents = async (filters) => {
    try {
      setLoading(true);
      setError(null);

      const data = await eventService.searchEvents(filters);

      setEvents(data);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Create an event
const createEvent = async (eventData) => {
  try {
    setError(null);

    const newEvent = await eventService.createEvent(eventData);

    setEvents((prevEvents) => [...prevEvents, newEvent]);

    return newEvent;
  } catch (err) {
    setError(err.message);
    throw err;
  }
};

// Update an event
const updateEvent = async (id, eventData) => {
  try {
    setError(null);

    const updatedEvent = await eventService.updateEvent(id, eventData);

    setEvents((prevEvents) =>
      prevEvents.map((event) =>
        event._id === id ? updatedEvent : event
      )
    );

    return updatedEvent;
  } catch (err) {
    setError(err.message);
    throw err;
  }
};

// Delete an event
const deleteEvent = async (id) => {
  try {
    setError(null);

    await eventService.deleteEvent(id);

    setEvents((prevEvents) =>
      prevEvents.filter((event) => event._id !== id)
    );
  } catch (err) {
    setError(err.message);
    throw err;
  }
};

// Add seats to an event
const addSeats = async (id, seats) => {
  try {
    setError(null);

    const updatedEvent = await eventService.addSeats(id, seats);

    setEvents((prevEvents) =>
      prevEvents.map((event) =>
        event._id === id ? updatedEvent : event
      )
    );

    return updatedEvent;
  } catch (err) {
    setError(err.message);
    throw err;
  }
};

  const value = {
  events,
  loading,
  error,
  fetchEvents,
  searchEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  addSeats,
};

  return (
    <EventContext.Provider value={value}>
      {children}
    </EventContext.Provider>
  );
};

export const useEvents = () => {
  const context = useContext(EventContext);

  if (!context) {
    throw new Error("useEvents must be used inside EventProvider");
  }

  return context;
};