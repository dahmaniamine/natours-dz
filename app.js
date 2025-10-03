const path = require('path');
const express = require('express');
const morgan = require('morgan');
const cookie = require('cookie-parser');
const compression = require('compression');
// eslint-disable-next-line import/no-extraneous-dependencies
const cors = require('cors');
const hpp = require('hpp');

const ratelimit = require('express-rate-limit');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');

const userrouter = require('./routers/user_router');
const tourrouter = require('./routers/tour_router');
const reviewrouter = require('./routers/review_router');
const viewrouter = require('./routers/view_router');
const bookingrouter = require('./routers/booking_router');
const AppError = require('./utiles/appError');
const GlobalErrorHandler = require('./controllers/errorcontoller');

// start express app
const app = express();

app.enable('trust proxy');

app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));

/*
app.use(
  cors({
    origin: 'https://www.natours.com',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true, // allow session cookie from browser to pass through
  }),
);
*/
/*
app.options(
  '*',
  cors({
    origin: 'https://natours-dz-cddb2612aabc.herokuapp.com',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  }),
);
*/

//security http
app.use(helmet());

// development loggin
app.use(morgan('dev'));

// limit request for same api
const limiter = ratelimit({
  max: 10,
  windowMS: 60 * 60 * 1000,
  message: 'too many request try after 1 hour',
});
app.use('/api', limiter);

//body parser , reading sara from body into req.body
app.use(express.json({ limit: '10kb' }));
app.use(cookie());

// data sanitization against no sql QUERY INJECTION
app.use(mongoSanitize());

//data sanitize against xss
app.use(xss());
app.use((req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; " +
      "style-src 'self' https://fonts.googleapis.com https://api.mapbox.com; " +
      "font-src 'self' https://fonts.gstatic.com; " +
      "script-src 'self' https://js.stripe.com https://api.mapbox.com https://cdnjs.cloudflare.com blob:; " +
      "worker-src 'self' blob:; " +
      'frame-src https://js.stripe.com; ' +
      "connect-src 'self' https://api.stripe.com https://api.mapbox.com https://events.mapbox.com; " +
      "img-src 'self' data: blob: https://api.mapbox.com https://cdnjs.cloudflare.com;",
  );
  next();
});

// prevent param
app.use(
  hpp({
    whitelist: [
      'duration',
      'maxGroupSize',
      'difficulty',
      'price',
      'ratingsAverage',
      'ratingsQuantity',
    ],
  }),
);

// compression
app.use(compression());

//serving static files

// random teste
app.use((req, res, next) => {
  req.time = new Date().toISOString();
  // console.log(req.cookies);
  next();
});

// ROUTES
app.use('/', viewrouter);
app.use('/api/v1/users', userrouter);
app.use('/api/v1/tours', tourrouter);
app.use('/api/v1/review', reviewrouter);
app.use('/api/v1/booking', bookingrouter);
// SERVER

app.all('*', (req, res, next) => {
  next(new AppError(`cant find this url ${req.originalUrl}`, 404));
});

app.use(GlobalErrorHandler);
module.exports = app;
