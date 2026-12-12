const router = require("express").Router();
const { protect } = require("../middleware/security");
const { myBookings, cancelBooking } = require("../controllers/bookingController");

router.use(protect);

router.get("/me", myBookings);
router.post("/:id/cancel", cancelBooking); // owner check happens in the service layer

module.exports = router;