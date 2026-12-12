const request = require("supertest");
const mongoose = require("mongoose");
const app = require("./helpers/testApp");
const Event = require("../models/Event");
const Booking = require("../models/Booking");
const { createUserWithToken, bearer } = require("./helpers/auth");

const DAY = 24 * 60 * 60 * 1000;
const daysFromNow = (n) => new Date(Date.now() + n * DAY);
const fakeId = () => new mongoose.Types.ObjectId().toString();

let counter = 0;
const seedEvent = (overrides = {}) => {
  counter += 1;
  return Event.create({
    eventCode: `BK${counter}`,
    name: "Rock Night",
    venue: "City Arena",
    category: "concert",
    date: daysFromNow(10),
    ticketPrice: 500,
    seatsAvailable: 100,
    ...overrides,
  });
};
// Insert a booking straight into the DB (bypasses the API and its rules)
const seedBooking = (user, event, overrides = {}) => {
  const tickets = overrides.tickets ?? 2;
  return Booking.create({
    user: user._id,
    event: event._id,
    tickets,
    totalPrice: event.ticketPrice * tickets,
    ...overrides,
  });
};

const seatsOf = async (eventId) => (await Event.findById(eventId)).seatsAvailable;

let admin, alice, bob; // each is { user, token }

beforeEach(async () => {
  admin = await createUserWithToken("admin");
  alice = await createUserWithToken("user");
  bob = await createUserWithToken("user");
});

// request helpers
const book = (eventId, token, body) =>
  request(app).post(`/api/events/${eventId}/book`).set(bearer(token)).send(body);
const addSeats = (eventId, token, body) =>
  request(app).post(`/api/events/${eventId}/add-seats`).set(bearer(token)).send(body);
const myBookings = (token) => request(app).get("/api/bookings/me").set(bearer(token));
const cancel = (bookingId, token) =>
  request(app).post(`/api/bookings/${bookingId}/cancel`).set(bearer(token));

// ---------------------------------------------------------------
describe("POST /api/events/:id/add-seats", () => {
  test("admin adds seats and gets the updated event back", async () => {
    const ev = await seedEvent({ seatsAvailable: 10 });
    const res = await addSeats(ev._id, admin.token, { seats: 50 });
    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(60);
    expect(await seatsOf(ev._id)).toBe(60);
  });

  test("a normal user gets 403 and seats don't change", async () => {
    const ev = await seedEvent({ seatsAvailable: 10 });
    const res = await addSeats(ev._id, alice.token, { seats: 50 });
    expect(res.status).toBe(403);
    expect(await seatsOf(ev._id)).toBe(10);
  });

  test("no token gives 401", async () => {
    const ev = await seedEvent();
    const res = await request(app).post(`/api/events/${ev._id}/add-seats`).send({ seats: 5 });
    expect(res.status).toBe(401);
  });

  test.each([[0], [-5], [2.5], ["abc"], ["10"], [null]])("rejects seats = %p with 400", async (seats) => {
    const ev = await seedEvent({ seatsAvailable: 10 });
    const res = await addSeats(ev._id, admin.token, { seats });
    expect(res.status).toBe(400);
    expect(await seatsOf(ev._id)).toBe(10);
  });

  test("rejects a missing seats field with 400", async () => {
    const ev = await seedEvent();
    expect((await addSeats(ev._id, admin.token, {})).status).toBe(400);
  });

  test("returns 404 for an unknown event", async () => {
    expect((await addSeats(fakeId(), admin.token, { seats: 5 })).status).toBe(404);
  });

  test("returns 400 for a malformed event id", async () => {
    expect((await addSeats("not-an-id", admin.token, { seats: 5 })).status).toBe(400);
  });

  test("two simultaneous additions are both applied", async () => {
    const ev = await seedEvent({ seatsAvailable: 10 });
    await Promise.all([
      addSeats(ev._id, admin.token, { seats: 10 }),
      addSeats(ev._id, admin.token, { seats: 10 }),
    ]);
    expect(await seatsOf(ev._id)).toBe(30);
  });
});

// ---------------------------------------------------------------
describe("POST /api/events/:id/book", () => {
  test("books tickets: 201, seats decrease, booking is saved correctly", async () => {
    const ev = await seedEvent({ seatsAvailable: 100, ticketPrice: 500 });
    const res = await book(ev._id, alice.token, { tickets: 2 });

    expect(res.status).toBe(201);
    expect(await seatsOf(ev._id)).toBe(98);

    const saved = await Booking.findOne();
    expect(saved.user.toString()).toBe(alice.user._id.toString());
    expect(saved.event.toString()).toBe(ev._id.toString());
    expect(saved.tickets).toBe(2);
    expect(saved.totalPrice).toBe(1000);
    expect(saved.status).toBe("confirmed");
    expect(saved.bookedAt).toBeInstanceOf(Date);
  });

  test("no token gives 401", async () => {
    const ev = await seedEvent();
    const res = await request(app).post(`/api/events/${ev._id}/book`).send({ tickets: 1 });
    expect(res.status).toBe(401);
  });

  test("the booking always belongs to the logged-in user, even if the body names someone else", async () => {
    const ev = await seedEvent();
    await book(ev._id, alice.token, { tickets: 1, user: bob.user._id.toString() });
    const saved = await Booking.findOne();
    expect(saved.user.toString()).toBe(alice.user._id.toString());
  });

  test("the same user can book the same event twice (two separate bookings)", async () => {
    const ev = await seedEvent({ seatsAvailable: 10 });
    await book(ev._id, alice.token, { tickets: 2 });
    await book(ev._id, alice.token, { tickets: 3 });
    expect(await Booking.countDocuments()).toBe(2);
    expect(await seatsOf(ev._id)).toBe(5);
  });

  test.each([[0], [-1], [1.5], ["2"], ["abc"], [null]])("rejects tickets = %p with 400", async (tickets) => {
    const ev = await seedEvent({ seatsAvailable: 10 });
    const res = await book(ev._id, alice.token, { tickets });
    expect(res.status).toBe(400);
    expect(await seatsOf(ev._id)).toBe(10);
    expect(await Booking.countDocuments()).toBe(0);
  });

  test("rejects a missing tickets field with 400", async () => {
    const ev = await seedEvent();
    expect((await book(ev._id, alice.token, {})).status).toBe(400);
  });

  test("rejects more tickets than seats with 400 and changes nothing", async () => {
    const ev = await seedEvent({ seatsAvailable: 3 });
    const res = await book(ev._id, alice.token, { tickets: 4 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/seats/i);
    expect(await seatsOf(ev._id)).toBe(3);
    expect(await Booking.countDocuments()).toBe(0);
  });

  test("allows booking exactly the remaining seats, then rejects the next booking", async () => {
    const ev = await seedEvent({ seatsAvailable: 3 });
    const first = await book(ev._id, alice.token, { tickets: 3 });
    expect(first.status).toBe(201);
    expect(await seatsOf(ev._id)).toBe(0);

    const second = await book(ev._id, bob.token, { tickets: 1 });
    expect(second.status).toBe(400);
    expect(await seatsOf(ev._id)).toBe(0);
  });

  test("rejects an event that has already passed with 400 and creates no booking", async () => {
    const ev = await seedEvent({ date: daysFromNow(-1), seatsAvailable: 10 });
    const res = await book(ev._id, alice.token, { tickets: 1 });
    expect(res.status).toBe(400);
    expect(await seatsOf(ev._id)).toBe(10);
    expect(await Booking.countDocuments()).toBe(0);
  });

  test("returns 404 for an unknown event", async () => {
    expect((await book(fakeId(), alice.token, { tickets: 1 })).status).toBe(404);
  });

  test("returns 400 for a malformed event id", async () => {
    expect((await book("not-an-id", alice.token, { tickets: 1 })).status).toBe(400);
  });

  test("locks in the price at booking time", async () => {
    const ev = await seedEvent({ ticketPrice: 500 });
    await book(ev._id, alice.token, { tickets: 2 });
    await Event.updateOne({ _id: ev._id }, { ticketPrice: 900 }); // price rises later
    const saved = await Booking.findOne();
    expect(saved.totalPrice).toBe(1000);
  });

  test("CONCURRENCY: two people competing for the last seats, only one wins", async () => {
    const ev = await seedEvent({ seatsAvailable: 5 });
    const results = await Promise.all([
      book(ev._id, alice.token, { tickets: 3 }),
      book(ev._id, bob.token, { tickets: 3 }),
    ]);
    const statuses = results.map((r) => r.status).sort();
    expect(statuses).toEqual([201, 400]);
    expect(await seatsOf(ev._id)).toBe(2);
    expect(await Booking.countDocuments()).toBe(1);
  });

  test("CONCURRENCY: many small bookings never oversell", async () => {
    const ev = await seedEvent({ seatsAvailable: 5 });
    const results = await Promise.all(
      Array.from({ length: 10 }, () => book(ev._id, alice.token, { tickets: 1 }))
    );
    const ok = results.filter((r) => r.status === 201).length;
    expect(ok).toBe(5);
    expect(await seatsOf(ev._id)).toBe(0);
    expect(await Booking.countDocuments()).toBe(5);
  });
});

// ---------------------------------------------------------------
describe("GET /api/bookings/me", () => {
  test("no token gives 401", async () => {
    expect((await request(app).get("/api/bookings/me")).status).toBe(401);
  });

  test("returns an empty array when the user has no bookings", async () => {
    const res = await myBookings(alice.token);
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test("returns only the logged-in user's bookings", async () => {
    const ev = await seedEvent();
    await seedBooking(alice.user, ev, { tickets: 1 });
    await seedBooking(alice.user, ev, { tickets: 2 });
    await seedBooking(bob.user, ev, { tickets: 3 });

    const res = await myBookings(alice.token);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    res.body.forEach((b) => expect(b.user).toBe(alice.user._id.toString()));
  });

  test("returns newest bookings first", async () => {
    const ev = await seedEvent();
    await seedBooking(alice.user, ev, { tickets: 1, bookedAt: daysFromNow(-3) });
    await seedBooking(alice.user, ev, { tickets: 2, bookedAt: daysFromNow(-1) });
    await seedBooking(alice.user, ev, { tickets: 3, bookedAt: daysFromNow(-2) });

    const res = await myBookings(alice.token);
    expect(res.body.map((b) => b.tickets)).toEqual([2, 3, 1]);
  });

  test("includes the event's details, not just its id", async () => {
    const ev = await seedEvent({ name: "Tech Summit", venue: "Expo Hall" });
    await seedBooking(alice.user, ev);

    const res = await myBookings(alice.token);
    expect(res.body[0].event).toMatchObject({ name: "Tech Summit", venue: "Expo Hall" });
  });

  test("includes cancelled bookings and shows their status", async () => {
    const ev = await seedEvent();
    await seedBooking(alice.user, ev, { status: "cancelled", cancelledAt: new Date() });
    await seedBooking(alice.user, ev, { status: "confirmed" });

    const res = await myBookings(alice.token);
    expect(res.body.map((b) => b.status).sort()).toEqual(["cancelled", "confirmed"]);
  });

  test("a booking made through the API shows up in the list", async () => {
    const ev = await seedEvent();
    await book(ev._id, alice.token, { tickets: 2 });
    const res = await myBookings(alice.token);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({ tickets: 2, totalPrice: 1000, status: "confirmed" });
  });
});

// ---------------------------------------------------------------
describe("POST /api/bookings/:id/cancel", () => {
  test("cancels: 200, status is cancelled, cancelledAt is set, seats are returned", async () => {
    const ev = await seedEvent({ seatsAvailable: 90 });
    const booking = await seedBooking(alice.user, ev, { tickets: 10 });

    const res = await cancel(booking._id, alice.token);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("cancelled");

    const saved = await Booking.findById(booking._id);
    expect(saved.status).toBe("cancelled");
    expect(saved.cancelledAt).toBeInstanceOf(Date);
    expect(await seatsOf(ev._id)).toBe(100);
  });

  test("no token gives 401", async () => {
    const ev = await seedEvent();
    const booking = await seedBooking(alice.user, ev);
    expect((await request(app).post(`/api/bookings/${booking._id}/cancel`)).status).toBe(401);
  });

  test("another user cannot cancel it (403) and nothing changes", async () => {
    const ev = await seedEvent({ seatsAvailable: 90 });
    const booking = await seedBooking(alice.user, ev, { tickets: 10 });

    const res = await cancel(booking._id, bob.token);
    expect(res.status).toBe(403);
    expect((await Booking.findById(booking._id)).status).toBe("confirmed");
    expect(await seatsOf(ev._id)).toBe(90);
  });

  test("even an admin cannot cancel someone else's booking", async () => {
    const ev = await seedEvent({ seatsAvailable: 90 });
    const booking = await seedBooking(alice.user, ev, { tickets: 10 });

    const res = await cancel(booking._id, admin.token);
    expect(res.status).toBe(403);
    expect(await seatsOf(ev._id)).toBe(90);
  });

  test("cancelling twice gives 400 the second time, and seats are returned only once", async () => {
    const ev = await seedEvent({ seatsAvailable: 90 });
    const booking = await seedBooking(alice.user, ev, { tickets: 10 });

    const first = await cancel(booking._id, alice.token);
    const second = await cancel(booking._id, alice.token);

    expect(first.status).toBe(200);
    expect(second.status).toBe(400);
    expect(second.body.error).toMatch(/already/i);
    expect(await seatsOf(ev._id)).toBe(100);
  });

  test("CONCURRENCY: two simultaneous cancels, one succeeds and seats return once", async () => {
    const ev = await seedEvent({ seatsAvailable: 90 });
    const booking = await seedBooking(alice.user, ev, { tickets: 10 });

    const results = await Promise.all([
      cancel(booking._id, alice.token),
      cancel(booking._id, alice.token),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([200, 400]);
    expect(await seatsOf(ev._id)).toBe(100);
  });

  test("cannot cancel after the event has started (400), nothing changes", async () => {
    const ev = await seedEvent({ seatsAvailable: 90 });
    const booking = await seedBooking(alice.user, ev, { tickets: 10 });
    await Event.updateOne({ _id: ev._id }, { date: daysFromNow(-1) }); // event is now in the past

    const res = await cancel(booking._id, alice.token);
    expect(res.status).toBe(400);
    expect((await Booking.findById(booking._id)).status).toBe("confirmed");
    expect(await seatsOf(ev._id)).toBe(90);
  });

  test("returns 404 for an unknown booking", async () => {
    expect((await cancel(fakeId(), alice.token)).status).toBe(404);
  });

  test("returns 400 for a malformed booking id", async () => {
    expect((await cancel("not-an-id", alice.token)).status).toBe(400);
  });

  test("seats freed by a cancellation can be booked by someone else", async () => {
    const ev = await seedEvent({ seatsAvailable: 0 }); // sold out
    const booking = await seedBooking(alice.user, ev, { tickets: 5 });

    expect((await book(ev._id, bob.token, { tickets: 5 })).status).toBe(400); // sold out
    await cancel(booking._id, alice.token);
    expect((await book(ev._id, bob.token, { tickets: 5 })).status).toBe(201);
  });

  test("full flow: book then cancel returns the event to its original seat count", async () => {
    const ev = await seedEvent({ seatsAvailable: 20 });
    const bookRes = await book(ev._id, alice.token, { tickets: 4 });
    expect(await seatsOf(ev._id)).toBe(16);

    await cancel(bookRes.body._id, alice.token);
    expect(await seatsOf(ev._id)).toBe(20);
  });
});