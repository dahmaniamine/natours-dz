const express = require('express');
const review = require('../controllers/reviewcontroller');
const auth = require('../controllers/auth');

const router = express.Router({ mergeParams: true });

router.use(auth.protect);
router
  .route('')
  .get(review.GetReviews)
  .post(
    auth.restrictTo('user', 'admin'),
    review.sendUserTour,
    review.CreateReview,
  );
router
  .route('/:id')
  .get(review.GetReview)
  .delete(auth.restrictTo('user', 'admin'), review.DeleteReview)
  .patch(auth.restrictTo('user', 'admin'), review.updateReview);

module.exports = router;
