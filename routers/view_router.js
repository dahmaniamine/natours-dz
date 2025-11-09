const express = require('express');
const view = require('../controllers/viewcontroller');
const booking = require('../controllers/bookingController');
const auth = require('../controllers/auth');

const route = express.Router();

route.get('/signup', view.signup);
route.get('/me', auth.protect, view.getAccount);
route.use(auth.Isloggedin);

route.get('/', booking.createcheckout, view.getViews);
route.get('/tours/:slug', view.getTour);
route.get('/login', view.login);
route.get('/getBooking', view.getmybooking);
route.get('/ManageTours', view.ManageTours);
route.get('/addTour', view.CreateTour);
route.get('/addUser', view.CreateUser);
route.get('/EditTour/:id', view.EditTour);
route.get('/ManageUsers', view.manageUsers);
route.get('/EditUser/:id', view.EditUser);
route.get('/ManageReviews', view.manageReviews);
/*
route.get('/UpdateTour', view.UpdateTour);
route.get('/DeleteTour', view.DeleteTour);
*/
module.exports = route;
