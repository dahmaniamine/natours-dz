const express = require('express');
const reviewrouter = require('../routers/review_router');
const tourcontroller = require('../controllers/tour_controller');
const auth = require('../controllers/auth');
//const review = require('../controllers/reviewcontroller');
const router = express.Router();

//router.param('id', tourcontroller.checkID);

router.use('/:tourId/reviews', reviewrouter);
router
  .route('/top-5-cheap')
  .get(tourcontroller.getCheap, tourcontroller.get_tours);

router.route('/stat').get(tourcontroller.getStat);
router
  .route('/monthly/:year')
  .get(
    auth.protect,
    auth.restrictTo('admin lead-guide'),
    tourcontroller.getmonthly,
  );

router.route('/distance/:latlang/unit/:unit').get(tourcontroller.getDistance);

router
  .route('/tours-within/:distance/center/:latlang/unit/:unit')
  .get(tourcontroller.getmap);

router
  .route('/')
  .get(tourcontroller.get_tours)
  .post(
    auth.protect,
    auth.restrictTo('admin', 'lead'),
    tourcontroller.uploadTourImages,
    tourcontroller.resizeTourimages,
    tourcontroller.createTour,
  );

router
  .route('/:id')
  .get(tourcontroller.get_tour)
  .patch(
    auth.protect,
    tourcontroller.uploadTourImages,
    tourcontroller.resizeTourimages,
    //  auth.restrictTo('admin', 'lead-guide'),
    tourcontroller.update_tours,
  )
  .delete(
    auth.protect,
    auth.restrictTo('admin', 'lead-guide'),
    tourcontroller.delete_tour,
  );
/*
router
  .route('/:tourId/reviews')
  .post(auth.protect, auth.restrictTo('user'), review.CreateReview);
*/
module.exports = router;
