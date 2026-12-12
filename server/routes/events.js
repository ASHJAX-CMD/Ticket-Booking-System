const router = require("express").Router();
const { protect, adminOnly } = require("../middleware/security");
const {
  createEvent,
  listEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
  addSeats,
} = require("../controllers/eventController");
const {bookTickets} = require("../controllers/bookingController")

// Every event route requires a valid token
router.use(protect);

router.get("/", listEvents);

// IMPORTANT: must be declared BEFORE "/:id", otherwise "search" is treated as an id
router.get("/search", searchEvents);

router.post("/", adminOnly, createEvent);
router.put("/:id", adminOnly, updateEvent);
router.delete("/:id", adminOnly, deleteEvent);
// router.post("/:id/add-seats", adminOnly, addSeats);

// Any logged-in user can book
// router.post("/:id/book", bookTickets);
router.post("/:id/add-seats", adminOnly, addSeats);
router.post("/:id/book", bookTickets); // any logged-in user
module.exports = router;