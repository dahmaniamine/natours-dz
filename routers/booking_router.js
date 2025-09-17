const express = require('express');
const booking = require('../controllers/bookingController');
const auth = require('../controllers/auth');

const router = express.Router();
router.use(auth.protect);

router.get('/checkout-session/:tourid', booking.getcheckoutSession);

router
  .route('/')
  .get(booking.getAllBookings)
  .post(auth.restrictTo('admin'), booking.createBooking);

router
  .route('/:id')
  .get(booking.getBooking)
  .patch(booking.updateBooking)
  .delete(booking.deleteBooking);

module.exports = router;
