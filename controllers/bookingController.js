require('dotenv').config();
const stripe = require('stripe')(
  'sk_test_51RjNnrP89dpxXWPjKnTeigNORtOfCg4HlOggDezxWzeYd68ziGEGmdcECcifDezAxk2Gw3bGrdjKGIKOPvtVeMxB00g15Ownzl',
);
const Tour = require('../models/tourmodel');
const factory = require('../controllers/factorymodel');
const Booking = require('../models/bookingmodel');
const catchAsync = require('../utiles/catchAsync');
const AppError = require('../utiles/appError');

exports.getcheckoutSession = catchAsync(async (req, res, next) => {
  // 1) Get the currently booked tour
  const tour = await Tour.findById(req.params.tourid);

  if (!tour) return next(new AppError('No tour found with that ID', 404));

  // 2) Create checkout session

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'payment',
    success_url: `${req.protocol}://${req.get('host')}/?tour=${req.params.tourid}&user=${req.user.id}&price=${tour.price}`,
    cancel_url: `${req.protocol}://${req.get('host')}/tour/${tour.slug}`,
    customer_email: req.user.email,
    client_reference_id: req.params.tourid,
    line_items: [
      {
        price_data: {
          currency: 'usd',
          unit_amount: tour.price * 100, // Stripe works in cents
          product_data: {
            name: `${tour.name} Tour`,
            description: tour.summary,
            images: [
              `${req.protocol}://${req.get('host')}/img/tours/${tour.imageCover}`,
            ],
          },
        },
        quantity: 1,
      },
    ],
  });

  // 3) Send session to client
  res.status(200).json({
    status: 'success',
    session,
  });
});

exports.createcheckout = catchAsync(async (req, res, next) => {
  const { tour, user, price } = req.query;

  if (!tour && !user && !price) return next();
  await Booking.create({ tour, user, price });

  res.redirect(req.originalUrl.split('?')[0]);
});

exports.createBooking = factory.createone(Booking);
exports.updateBooking = factory.updateone(Booking);
exports.deleteBooking = factory.deleteone(Booking);
exports.getBooking = factory.getone(Booking);
exports.getAllBookings = factory.getall(Booking);
exports.deleteBookings = factory.deleteall(Booking);
