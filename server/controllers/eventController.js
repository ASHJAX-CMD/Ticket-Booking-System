const eventService = require("../services/eventService");

const createEvent = async (req, res, next) => {
  try {
    const event = await eventService.createEvent(req.body);
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
};

const listEvents = async (req, res, next) => {
  try {
    res.status(200).json(await eventService.listEvents());
  } catch (err) {
    next(err);
  }
};

const searchEvents = async (req, res, next) => {
  try {
    res.status(200).json(await eventService.searchEvents(req.query));
  } catch (err) {
    next(err);
  }
};

const updateEvent = async (req, res, next) => {
  try {
    res.status(200).json(await eventService.updateEvent(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
};

const deleteEvent = async (req, res, next) => {
  try {
    await eventService.deleteEvent(req.params.id);
    res.status(200).json({ message: "Event deleted" });
  } catch (err) {
    next(err);
  }
};

const addSeats = async (req, res, next) => {
  try {
    res.status(200).json(await eventService.addSeats(req.params.id, req.body.seats));
  } catch (err) {
    next(err);
  }
};

module.exports = { createEvent, listEvents, searchEvents, updateEvent, deleteEvent, addSeats };