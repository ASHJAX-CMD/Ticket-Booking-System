const Event = require("../models/Event");
const AppError = require("../utils/AppError");

const CATEGORIES = ["concert", "conference", "sports", "theatre"];
const REQUIRED = ["eventCode", "name", "venue", "category", "date", "ticketPrice", "seatsAvailable"];
const UPDATABLE = ["eventCode", "name", "venue", "category", "date", "ticketPrice"];

const normalizeCode = (code) => String(code).trim().toUpperCase();
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pick = (obj, keys) =>
    keys.reduce((acc, k) => (obj[k] !== undefined ? { ...acc, [k]: obj[k] } : acc), {});
const toDate = (v, label) => {
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) throw new AppError(`${label} is not a valid date`, 400);
    return d;
};

// Checks only the fields that are present. With partial=false, all fields are required.
const validateObjectId = (id) => {
    if (!/^[a-fA-F0-9]{24}$/.test(id)) {
        throw new AppError("Invalid event ID", 400);
    }
};
const validateQuery = (query) => {
    for (const [key, value] of Object.entries(query)) {
        if (typeof value !== "string") {
            throw new AppError(`${key} must be a string`, 400);
        }
    }
};



const validateFields = (data, { partial = false } = {}) => {
    if (!partial) {
        for (const f of REQUIRED) {
            if (data[f] === undefined || data[f] === null || data[f] === "") {
                throw new AppError(`${f} is required`, 400);
            }
        }
    }
    if (data.category !== undefined && !CATEGORIES.includes(data.category)) {
        throw new AppError(`category must be one of: ${CATEGORIES.join(", ")}`, 400);
    }
    if (data.date !== undefined) toDate(data.date, "date");
    if (data.ticketPrice !== undefined && !(typeof data.ticketPrice === "number" && data.ticketPrice >= 0)) {
        throw new AppError("ticketPrice must be a number, 0 or more", 400);
    }
    if (data.seatsAvailable !== undefined && !(Number.isInteger(data.seatsAvailable) && data.seatsAvailable >= 0)) {
        throw new AppError("seatsAvailable must be a whole number, 0 or more", 400);
    }
};

const createEvent = async (body) => {
    const data = pick(body, REQUIRED);
    validateFields(data);
    data.eventCode = normalizeCode(data.eventCode);

    // Clear error message; the unique index is the safety net for simultaneous requests
    if (await Event.findOne({ eventCode: data.eventCode })) {
        throw new AppError("Event code already exists", 409);
    }
    return Event.create(data);
};

const listEvents = async () => {
    // TODO (optional): pagination with ?page= and ?limit=
    return Event.find({ date: { $gt: new Date() } }).sort({ date: 1 });
};

const searchEvents = async (query) => {

        const allowedParams = [
        "name",
        "venue",
        "category",
        "from",
        "to",
        "minPrice",
        "maxPrice"
    ];

    for (const [key, value] of Object.entries(query)) {

        // Reject unknown parameters
        if (!allowedParams.includes(key)) {
            return [];
        }

        // Reject objects and arrays
        if (typeof value !== "string") {
            return [];
        }
    }
    const filter = {};
    // String() also stops objects like ?name[$ne]=x from reaching the query
    if (query.name) filter.name = { $regex: escapeRegex(String(query.name)), $options: "i" };
    if (query.venue) filter.venue = { $regex: escapeRegex(String(query.venue)), $options: "i" };

    if (query.category) {
        if (!CATEGORIES.includes(query.category)) throw new AppError("Invalid category", 400);
        filter.category = query.category;
    }

    if (query.from || query.to) {
        filter.date = {};
        if (query.from) filter.date.$gte = toDate(query.from, "from");
        if (query.to) filter.date.$lte = toDate(query.to, "to");
    }

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
        filter.ticketPrice = {};
        for (const [param, op] of [["minPrice", "$gte"], ["maxPrice", "$lte"]]) {
            if (query[param] === undefined) continue;
            const n = Number(query[param]);
            if (query[param] === "" || Number.isNaN(n)) throw new AppError(`${param} must be a number`, 400);
            filter.ticketPrice[op] = n;
        }
    }

    // TODO: decide whether search should only return upcoming events (like the list endpoint)
    return Event.find(filter).sort({ date: 1 });
};

const updateEvent = async (id, body) => {
    const updates = pick(body, UPDATABLE); // seatsAvailable is NOT updatable here; use add-seats
    validateObjectId(id);
    if (Object.keys(updates).length === 0) throw new AppError("No valid fields to update", 400);
    validateFields(updates, { partial: true });

    if (updates.eventCode !== undefined) {
        updates.eventCode = normalizeCode(updates.eventCode);
        const clash = await Event.findOne({ eventCode: updates.eventCode, _id: { $ne: id } });
        if (clash) throw new AppError("Event code already exists", 409);
    }

    const event = await Event.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    if (!event) throw new AppError("Event not found", 404);
    return event;
};

const deleteEvent = async (id) => {

    validateObjectId(id);
    const event = await Event.findByIdAndDelete(id);
    if (!event) throw new AppError("Event not found", 404);
};


const addSeats = async (id, seats) => {
    validateObjectId(id);
    if (!Number.isInteger(seats) || seats < 1) {
        throw new AppError("seats must be a whole number of at least 1", 400);
    }
    // One atomic update, so two admins adding seats at once can't overwrite each other
    const event = await Event.findByIdAndUpdate(id, { $inc: { seatsAvailable: seats } }, { new: true });
    if (!event) throw new AppError("Event not found", 404);
    return event;
};

module.exports = { createEvent, listEvents, searchEvents, updateEvent, deleteEvent, addSeats };