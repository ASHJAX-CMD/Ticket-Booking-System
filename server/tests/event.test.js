const request = require("supertest");
const mongoose = require("mongoose");
const app = require("./helpers/testApp");
const Event = require("../models/Event");
const { createUserWithToken, bearer } = require("./helpers/auth");

const DAY = 24 * 60 * 60 * 1000;
const daysFromNow = (n) => new Date(Date.now() + n * DAY);

let counter = 0;
// A valid event body. Pass overrides to change fields.
const eventBody = (overrides = {}) => {
  counter += 1;
  return {
    eventCode: `EVT${counter}`,
    name: "Rock Night",
    venue: "City Arena",
    category: "concert",
    date: daysFromNow(10).toISOString(),
    ticketPrice: 500,
    seatsAvailable: 100,
    ...overrides,
  };
};
// Insert straight into the DB (bypasses the API, lets us create past events)
const seed = (overrides = {}) => Event.create(eventBody(overrides));

let adminToken;
let userToken;

beforeEach(async () => {
  adminToken = (await createUserWithToken("admin")).token;
  userToken = (await createUserWithToken("user")).token;
});

const fakeId = () => new mongoose.Types.ObjectId().toString();

// ---------------------------------------------------------------
describe("access control", () => {
  const routes = [
    ["post", "/api/events"],
    ["get", "/api/events"],
    ["get", "/api/events/search"],
    ["put", `/api/events/${"a".repeat(24)}`],
    ["delete", `/api/events/${"a".repeat(24)}`],
  ];

  test.each(routes)("%s %s without a token gives 401", async (method, url) => {
    const res = await request(app)[method](url);
    expect(res.status).toBe(401);
  });

  test("a normal user cannot create an event (403)", async () => {
    const res = await request(app).post("/api/events").set(bearer(userToken)).send(eventBody());
    expect(res.status).toBe(403);
    expect(await Event.countDocuments()).toBe(0);
  });

  test("a normal user cannot update an event (403)", async () => {
    const ev = await seed();
    const res = await request(app).put(`/api/events/${ev._id}`).set(bearer(userToken)).send({ name: "Hacked" });
    expect(res.status).toBe(403);
    expect((await Event.findById(ev._id)).name).toBe("Rock Night");
  });

  test("a normal user cannot delete an event (403)", async () => {
    const ev = await seed();
    const res = await request(app).delete(`/api/events/${ev._id}`).set(bearer(userToken));
    expect(res.status).toBe(403);
    expect(await Event.countDocuments()).toBe(1);
  });

  test("a normal user can list and search events", async () => {
    await seed();
    const list = await request(app).get("/api/events").set(bearer(userToken));
    const search = await request(app).get("/api/events/search").set(bearer(userToken));
    expect(list.status).toBe(200);
    expect(search.status).toBe(200);
  });
});

// ---------------------------------------------------------------
describe("POST /api/events", () => {
  const create = (body) => request(app).post("/api/events").set(bearer(adminToken)).send(body);

  test("admin creates an event and gets 201 with the saved event", async () => {
    const body = eventBody();
    const res = await create(body);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ name: body.name, venue: body.venue, category: "concert", ticketPrice: 500, seatsAvailable: 100 });
    expect(res.body._id).toBeDefined();
    expect(await Event.countDocuments()).toBe(1);
  });

  test("stores the event code trimmed and uppercase", async () => {
    const res = await create(eventBody({ eventCode: "  ab12 " }));
    expect(res.status).toBe(201);
    expect(res.body.eventCode).toBe("AB12");
  });

  test("ignores fields it doesn't know about (e.g. a supplied _id)", async () => {
    const id = fakeId();
    const res = await create({ ...eventBody(), _id: id });
    expect(res.status).toBe(201);
    expect(res.body._id).not.toBe(id);
  });

  test.each(["eventCode", "name", "venue", "category", "date", "ticketPrice", "seatsAvailable"])(
    "rejects a missing %s with 400",
    async (field) => {
      const body = eventBody();
      delete body[field];
      const res = await create(body);
      expect(res.status).toBe(400);
      expect(await Event.countDocuments()).toBe(0);
    }
  );

  test("rejects a duplicate event code with 409", async () => {
    await create(eventBody({ eventCode: "DUP1" }));
    const res = await create(eventBody({ eventCode: "DUP1" }));
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/code/i);
    expect(await Event.countDocuments()).toBe(1);
  });

  test("treats event codes case-insensitively for duplicates", async () => {
    await create(eventBody({ eventCode: "DUP2" }));
    const res = await create(eventBody({ eventCode: "dup2" }));
    expect(res.status).toBe(409);
  });

  test("rejects a negative ticket price with 400", async () => {
    expect((await create(eventBody({ ticketPrice: -1 }))).status).toBe(400);
  });

  test("rejects a ticket price sent as a string with 400", async () => {
    expect((await create(eventBody({ ticketPrice: "500" }))).status).toBe(400);
  });

  test("rejects non-whole or negative seats with 400", async () => {
    expect((await create(eventBody({ seatsAvailable: 10.5 }))).status).toBe(400);
    expect((await create(eventBody({ seatsAvailable: -5 }))).status).toBe(400);
  });

  test("rejects an invalid category with 400", async () => {
    expect((await create(eventBody({ category: "party" }))).status).toBe(400);
  });

  test("rejects an invalid date with 400", async () => {
    expect((await create(eventBody({ date: "not-a-date" }))).status).toBe(400);
  });
});

// ---------------------------------------------------------------
describe("GET /api/events", () => {
  const list = () => request(app).get("/api/events").set(bearer(userToken));

  test("returns upcoming events", async () => {
    await seed({ name: "Future" });
    const res = await list();
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].name).toBe("Future");
  });

  test("excludes events that already happened", async () => {
    await seed({ name: "Past", date: daysFromNow(-1) });
    await seed({ name: "Future", date: daysFromNow(1) });
    const res = await list();
    expect(res.body.map((e) => e.name)).toEqual(["Future"]);
  });

  test("sorts events by date, soonest first", async () => {
    await seed({ name: "Later", date: daysFromNow(30) });
    await seed({ name: "Sooner", date: daysFromNow(2) });
    await seed({ name: "Middle", date: daysFromNow(10) });
    const res = await list();
    expect(res.body.map((e) => e.name)).toEqual(["Sooner", "Middle", "Later"]);
  });

  test("returns an empty array when there are no upcoming events", async () => {
    const res = await list();
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

// ---------------------------------------------------------------
describe("GET /api/events/search", () => {
  const search = (query) => request(app).get("/api/events/search").query(query).set(bearer(userToken));
  const names = (res) => res.body.map((e) => e.name).sort();

  beforeEach(async () => {
    await seed({ name: "Rock Night", venue: "City Arena", category: "concert", ticketPrice: 500, date: daysFromNow(5) });
    await seed({ name: "Tech Summit", venue: "Expo Hall", category: "conference", ticketPrice: 2000, date: daysFromNow(10) });
    await seed({ name: "Cricket Final", venue: "City Stadium", category: "sports", ticketPrice: 1000, date: daysFromNow(20) });
  });

  test("with no filters returns every event", async () => {
    const res = await search({});
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
  });

  test("filters by name (partial, case-insensitive)", async () => {
    expect(names(await search({ name: "rock" }))).toEqual(["Rock Night"]);
  });

  test("filters by venue (partial, case-insensitive)", async () => {
    expect(names(await search({ venue: "city" }))).toEqual(["Cricket Final", "Rock Night"]);
  });

  test("filters by category", async () => {
    expect(names(await search({ category: "conference" }))).toEqual(["Tech Summit"]);
  });

  test("filters by date range (from and to)", async () => {
    const res = await search({ from: daysFromNow(7).toISOString(), to: daysFromNow(15).toISOString() });
    expect(names(res)).toEqual(["Tech Summit"]);
  });

  test("filters with only a 'from' date", async () => {
    const res = await search({ from: daysFromNow(15).toISOString() });
    expect(names(res)).toEqual(["Cricket Final"]);
  });

  test("filters by price range (minPrice and maxPrice)", async () => {
    expect(names(await search({ minPrice: 800, maxPrice: 1500 }))).toEqual(["Cricket Final"]);
  });

  test("price range includes the boundary values", async () => {
    expect(names(await search({ minPrice: 500, maxPrice: 1000 }))).toEqual(["Cricket Final", "Rock Night"]);
  });

  test("combines several filters", async () => {
    const res = await search({ venue: "city", category: "sports", maxPrice: 1500 });
    expect(names(res)).toEqual(["Cricket Final"]);
  });

  test("returns an empty array when nothing matches", async () => {
    const res = await search({ name: "doesnotexist" });
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test("treats regex characters in the search as plain text", async () => {
    const res = await search({ name: ".*" });
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test("does not let an object in the query act as a Mongo operator", async () => {
    const res = await request(app).get("/api/events/search?name[$ne]=x").set(bearer(userToken));
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test("rejects an invalid category with 400", async () => {
    expect((await search({ category: "party" })).status).toBe(400);
  });

  test("rejects a non-numeric price with 400", async () => {
    expect((await search({ minPrice: "abc" })).status).toBe(400);
    expect((await search({ maxPrice: "abc" })).status).toBe(400);
  });

  test("rejects an invalid date with 400", async () => {
    expect((await search({ from: "nope" })).status).toBe(400);
    expect((await search({ to: "nope" })).status).toBe(400);
  });

  test("'/search' is not mistaken for an event id", async () => {
    const res = await search({});
    expect(res.status).not.toBe(400); // a CastError here would mean the route order is wrong
  });
});

// ---------------------------------------------------------------
describe("PUT /api/events/:id", () => {
  const update = (id, body, token = adminToken) =>
    request(app).put(`/api/events/${id}`).set(bearer(token)).send(body);

  test("admin updates fields and gets the updated event back", async () => {
    const ev = await seed();
    const res = await update(ev._id, { name: "New Name", ticketPrice: 750, venue: "New Venue" });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: "New Name", ticketPrice: 750, venue: "New Venue" });
    const saved = await Event.findById(ev._id);
    expect(saved.name).toBe("New Name");
  });

  test("leaves fields that weren't sent unchanged", async () => {
    const ev = await seed();
    await update(ev._id, { name: "Only Name Changed" });
    const saved = await Event.findById(ev._id);
    expect(saved.venue).toBe("City Arena");
    expect(saved.ticketPrice).toBe(500);
  });

  test("normalizes a changed event code to uppercase", async () => {
    const ev = await seed();
    const res = await update(ev._id, { eventCode: "newcode" });
    expect(res.body.eventCode).toBe("NEWCODE");
  });

  test("rejects a code that belongs to another event with 409", async () => {
    await seed({ eventCode: "TAKEN" });
    const ev = await seed({ eventCode: "MINE" });
    const res = await update(ev._id, { eventCode: "taken" });
    expect(res.status).toBe(409);
    expect((await Event.findById(ev._id)).eventCode).toBe("MINE");
  });

  test("allows an event to keep its own code", async () => {
    const ev = await seed({ eventCode: "SAME" });
    const res = await update(ev._id, { eventCode: "SAME", name: "Renamed" });
    expect(res.status).toBe(200);
  });

  test("ignores seatsAvailable in the body", async () => {
    const ev = await seed({ seatsAvailable: 100 });
    const res = await update(ev._id, { seatsAvailable: 5, name: "Renamed" });
    expect(res.status).toBe(200);
    expect((await Event.findById(ev._id)).seatsAvailable).toBe(100);
  });

  test("rejects a body with no updatable fields with 400", async () => {
    const ev = await seed();
    expect((await update(ev._id, {})).status).toBe(400);
    expect((await update(ev._id, { seatsAvailable: 5 })).status).toBe(400);
  });

  test("rejects invalid values with 400 and changes nothing", async () => {
    const ev = await seed();
    expect((await update(ev._id, { ticketPrice: -10 })).status).toBe(400);
    expect((await update(ev._id, { category: "party" })).status).toBe(400);
    expect((await update(ev._id, { date: "nope" })).status).toBe(400);
    expect((await Event.findById(ev._id)).ticketPrice).toBe(500);
  });

  test("returns 404 for an id that doesn't exist", async () => {
    const res = await update(fakeId(), { name: "x" });
    expect(res.status).toBe(404);
  });

  test("returns 400 for a malformed id", async () => {
    const res = await update("not-an-id", { name: "x" });
    expect(res.status).toBe(400);
  });
});

// ---------------------------------------------------------------
describe("DELETE /api/events/:id", () => {
  const remove = (id) => request(app).delete(`/api/events/${id}`).set(bearer(adminToken));

  test("admin deletes an event", async () => {
    const ev = await seed();
    const res = await remove(ev._id);
    expect(res.status).toBe(200);
    expect(await Event.findById(ev._id)).toBeNull();
  });

  test("only deletes the requested event", async () => {
    const keep = await seed();
    const gone = await seed();
    await remove(gone._id);
    expect(await Event.findById(keep._id)).not.toBeNull();
    expect(await Event.countDocuments()).toBe(1);
  });

  test("returns 404 for an id that doesn't exist", async () => {
    expect((await remove(fakeId())).status).toBe(404);
  });

  test("returns 400 for a malformed id", async () => {
    expect((await remove("not-an-id")).status).toBe(400);
  });

  test("a deleted event no longer appears in the list", async () => {
    const ev = await seed();
    await remove(ev._id);
    const res = await request(app).get("/api/events").set(bearer(userToken));
    expect(res.body).toEqual([]);
  });

  // TODO: once you decide what happens when an event has confirmed bookings,
  // add a test for it here (e.g. "returns 409 if the event has confirmed bookings").
});


// ---------------------------------------------------------------
// POST /api/events/:id/book

describe("POST /api/events/:id/book", () => {
  const book = (eventId, token, body) =>
    request(app)
      .post(`/api/events/${eventId}/book`)
      .set(bearer(token))
      .send(body);

  test("allows a logged-in user to book tickets", async () => {
    const ev = await seed({ seatsAvailable: 100 });

    const res = await book(ev._id, userToken, { tickets: 2 });

    expect(res.status).toBe(201);

    const updatedEvent = await Event.findById(ev._id);
    expect(updatedEvent.seatsAvailable).toBe(98);
  });

  test("decreases available seats by the exact ticket quantity", async () => {
    const ev = await seed({ seatsAvailable: 50 });

    const res = await book(ev._id, userToken, { tickets: 5 });

    expect(res.status).toBe(201);

    const updatedEvent = await Event.findById(ev._id);
    expect(updatedEvent.seatsAvailable).toBe(45);
  });

  test("rejects booking when insufficient seats are available", async () => {
    const ev = await seed({ seatsAvailable: 2 });

    const res = await book(ev._id, userToken, { tickets: 3 });

    expect(res.status).toBe(400);

    const updatedEvent = await Event.findById(ev._id);
    expect(updatedEvent.seatsAvailable).toBe(2);
  });

  test.each([0, -1, 1.5, "2", null])(
    "rejects invalid ticket quantity: %s",
    async (tickets) => {
      const ev = await seed({ seatsAvailable: 100 });

      const res = await book(ev._id, userToken, { tickets });

      expect(res.status).toBe(400);

      const updatedEvent = await Event.findById(ev._id);
      expect(updatedEvent.seatsAvailable).toBe(100);
    }
  );

  test("returns 404 when the event does not exist", async () => {
    const res = await book(
      fakeId(),
      userToken,
      { tickets: 2 }
    );

    expect(res.status).toBe(404);
  });

  test("returns 401 when the user is not authenticated", async () => {
    const ev = await seed();

    const res = await request(app)
      .post(`/api/events/${ev._id}/book`)
      .send({ tickets: 2 });

    expect(res.status).toBe(401);
  });

  test("returns 400 for a malformed event ID", async () => {
    const res = await book("invalid-id", userToken, {
      tickets: 2,
    });

    expect(res.status).toBe(400);
  });
});


// ---------------------------------------------------------------
// POST /api/events/:id/add-seats

describe("POST /api/events/:id/add-seats", () => {
  const addSeats = (eventId, token, body) =>
    request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set(bearer(token))
      .send(body);

  test("allows an admin to add seats", async () => {
    const ev = await seed({ seatsAvailable: 100 });

    const res = await addSeats(ev._id, adminToken, {
      seats: 50,
    });

    expect(res.status).toBe(200);

    const updatedEvent = await Event.findById(ev._id);
    expect(updatedEvent.seatsAvailable).toBe(150);
  });

  test("adds the exact number of requested seats", async () => {
    const ev = await seed({ seatsAvailable: 20 });

    const res = await addSeats(ev._id, adminToken, {
      seats: 30,
    });

    expect(res.status).toBe(200);

    const updatedEvent = await Event.findById(ev._id);
    expect(updatedEvent.seatsAvailable).toBe(50);
  });

  test("does not allow a normal user to add seats", async () => {
    const ev = await seed({ seatsAvailable: 100 });

    const res = await addSeats(ev._id, userToken, {
      seats: 50,
    });

    expect(res.status).toBe(403);

    const updatedEvent = await Event.findById(ev._id);
    expect(updatedEvent.seatsAvailable).toBe(100);
  });

  test("returns 401 when no token is provided", async () => {
    const ev = await seed();

    const res = await request(app)
      .post(`/api/events/${ev._id}/add-seats`)
      .send({ seats: 50 });

    expect(res.status).toBe(401);
  });

  test.each([0, -1, 1.5, "50", null])(
    "rejects invalid seat quantity: %s",
    async (seats) => {
      const ev = await seed({ seatsAvailable: 100 });

      const res = await addSeats(ev._id, adminToken, {
        seats,
      });

      expect(res.status).toBe(400);

      const updatedEvent = await Event.findById(ev._id);
      expect(updatedEvent.seatsAvailable).toBe(100);
    }
  );

  test("returns 404 when the event does not exist", async () => {
    const res = await addSeats(
      fakeId(),
      adminToken,
      { seats: 50 }
    );

    expect(res.status).toBe(404);
  });

  test("returns 400 for a malformed event ID", async () => {
    const res = await addSeats(
      "invalid-id",
      adminToken,
      { seats: 50 }
    );

    expect(res.status).toBe(400);
  });
});
