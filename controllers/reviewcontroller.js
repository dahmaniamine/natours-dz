const Review = require('../models/reviewmodel');
const factory = require('../controllers/factorymodel');
//const catchAsync = require('../utiles/catchAsync');
//const AppError = require('../utiles/appError');

exports.sendUserTour = (req, res, next) => {
  if (!req.body.tour) req.body.tour = req.params.tourId;
  if (!req.body.user) req.body.user = req.user.id;
  next();
};

exports.GetReviews = factory.getall(Review);
exports.CreateReview = factory.createone(Review);
exports.GetReview = factory.getone(Review);
exports.DeleteReview = factory.deleteone(Review);
exports.updateReview = factory.updateone(Review);
