const nodeDev = (err, req, res) => {
  // API
  if (req.originalUrl.startsWith('/api')) {
    res.status(err.statuscode).json({
      status: err.status,
      message: err.message,
      stack: err.stack,
      error: err,
    });
  } else {
    // rendred website
    res.status(err.statuscode).render('eroor', {
      title: '404 ERROR',
      msg: err.message,
    });
  }
};

const nodProd = (err, req, res) => {
  const isApi = req.originalUrl.startsWith('/api');

  if (isApi && err.isOperational) {
    return res.status(err.statuscode).json({
      status: err.status,
      message: err.message,
    });
  }

  if (!isApi && err.isOperational) {
    return res.status(err.statuscode).render('eroor', {
      title: '404 ERROR',
      msg: err.message,
    });
  }

  console.log('ERROR', err);

  if (isApi) {
    return res.status(500).json({
      status: 'ERROR',
      message: 'haja machi nrml',
    });
  }

  return res.status(err.statuscode).render('eroor', {
    title: '404 ERROR',
    msg: 'please try again later',
  });
};

module.exports = (err, req, res, next) => {
  err.statuscode = err.statuscode || 500;
  err.status = err.status || 'ERROR';

  if (process.env.NODE_ENV === 'development') {
    nodeDev(err, req, res);
  } else if (process.env.NODE_ENV === 'production') {
    const error = { ...err };
    error.message = err.message;
    error.isOperational = true;
    if (error.code === 11000) {
      //console.log(error);
      const field = Object.keys(err.keyValue)[0];
      const value = err.keyValue[field];
      error.message = `La valeur '${value}' pour le champ '${field}' existe déjà.`;
      error.statuscode = 400;
      error.status = 'fail';
      error.isOperational = true;
    }
    /*
    if (error.name === 'JsonWebTokenError') {
      error.message = 'Invalid token ! 3wd again';
      error.statuscode = 401;
      error.status = 'fail';
      error.isOperational = true;
    }
      */

    if (error.name === 'TokenExpiredError') {
      error.message = 'Your Token has expired';
      error.statuscode = 401;
      error.status = 'fail';
      error.isOperational = true;
    }

    nodProd(error, req, res);
  }
};
