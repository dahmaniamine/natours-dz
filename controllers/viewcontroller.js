const catchasync = require('../utiles/catchAsync');
const Tour = require('../models/tourmodel');
const Booking = require('../models/bookingmodel');
const AppError = require('../utiles/appError');
const User = require('../models/usermodel');
const Review = require('../models/reviewmodel');
//const User = require('../models/usermodel');
exports.getViews = catchasync(async (req, res, next) => {
  //1- Get Data
  const tours = await Tour.find(); // 2 -Build template

  //3 Render data using tour data from 1
  res.status(200).render('overview', {
    title: 'All Tours',
    tours,
  });
});

exports.getTour = catchasync(async (req, res, next) => {
  // 1 get data
  const tour = await Tour.findOne({ slug: req.params.slug }).populate({
    path: 'reviews',
    select: 'review user rating',
  });

  // Only attempt to load the current user if `req.user` exists (user is authenticated)
  let user;
  if (req.user && req.user.id) {
    user = await User.findById(req.user.id);
  }

  if (!tour) {
    return next(new AppError('no tour found with this name', 404));
  }

  // 2 build template
  res.status(200).render('tour', {
    title: tour.name,
    tour,
    user,
  });
});

exports.login = catchasync(async (req, res, next) => {
  // const user = await User.findOne();
  res.status(200).render('login', {
    title: 'Log In',
  });
});

exports.getAccount = (req, res) => {
  res.status(200).render('account', {
    title: 'Your Account',
  });
};

exports.updateAccount = (req, res) => {
  res.status(200).render('account', {});
};

exports.signup = (req, res) => {
  res.status(200).render('signup', {
    title: 'Sign Up',
  });
};

exports.getmybooking = catchasync(async (req, res, next) => {
  //1 find all bookings dans user
  //console.log(req.user);
  const book = await Booking.find({ user: req.user.id });
  //console.log(book);
  // tableau fih id ta3 les tours li lginahoum f current user
  const tourid = book.map((el) => el.tour);
  //console.log(tourid);
  const tours = await Tour.find({ _id: { $in: tourid } });

  res.status(200).render('overview', {
    title: 'All Booking',
    tours,
  });
});

exports.ManageTours = async (req, res, next) => {
  const tours = await Tour.find();
  res.status(200).render('manageTours', {
    title: 'Manage Tours',
    tours,
  });
};

exports.manageUsers = async (req, res, next) => {
  const users = await User.find();
  if (!users) {
    return new AppError('no user find');
  }
  res.status(200).render('manageUsers', {
    title: 'Manage Users',
    users,
  });
};

exports.CreateTour = async (req, res, next) => {
  res.status(200).render('CreateTour', {
    title: 'Create New Tour',
  });
};

exports.CreateUser = async (req, res, next) => {
  res.status(200).render('create_user', {
    title: 'Create New User',
  });
};

exports.EditTour = async (req, res, next) => {
  const tourid = req.params.id;

  const tour = await Tour.findById(tourid);
  if (!tour) {
    return new AppError('ya pas id ');
  }

  res.status(200).render('Edit_Tour', {
    title: 'Edit Tour',
    tour,
  });
};

exports.EditUser = async (req, res, next) => {
  const userid = req.params.id;

  const useredit = await User.findById(userid);
  if (!useredit) {
    return new AppError('no user found');
  }
  res.status(200).render('EditUser', {
    title: 'Edit User',
    useredit,
  });
};

exports.DeleteTour = async (req, res, next) => {};

//*********** Reviews ****************/
exports.manageReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate({ path: 'user', select: 'name photo' })
      .populate({ path: 'tour', select: 'name' })
      .lean();

    if (reviews.length === 0) {
      return res.status(200).render('manageReviews', {
        title: 'Manage Reviews',
        reviews: [],
        message: 'No reviews found',
      });
    }

    res.status(200).render('manageReviews', {
      title: 'Manage Reviews',
      reviews,
    });
  } catch (err) {
    next(err);
  }
};
