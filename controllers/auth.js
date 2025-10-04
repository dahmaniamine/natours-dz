const { promisify } = require('util');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/usermodel');
const catchAsync = require('../utiles/catchAsync');
const AppError = require('../utiles/appError');
const Email = require('../utiles/email');
//const { locales } = require('validator/lib/isAlpha');

// jwt.sign({ id } howa jwt.sign({ id: id }

const signToken = (i) =>
  jwt.sign({ id: i }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });

const createtoken = (user, statuscode, res) => {
  const token = signToken(user._id);

  // parse cookie expiry (days)
  const cookieDays = Number(process.env.JWT_COOKIE_EXPIRED) || 90; // fallback 90 days
  const cookieExpiryDate = new Date(
    Date.now() + cookieDays * 24 * 60 * 60 * 1000,
  );

  const cookieoption = {
    expires: cookieExpiryDate,
    httpOnly: true,
  };

  if (process.env.NODE_ENV === 'production') cookieoption.secure = true;

  // set cookie
  res.cookie('jwt', token, cookieoption);

  // hide password and send response
  user.password = undefined;
  res.status(statuscode).json({
    status: 'success',
    token,
    data: {},
  });
};

/* jwt.sign({ id: user._id }, process.env., {
      expiresIn: process.env.jwt_expire,
    }); */

//////////////////////// CREATION DE COMPTE ////////////////
exports.signUp = catchAsync(async (req, res, next) => {
  // Create user (assumes User model handles hashing)
  const newuser = await User.create({
    name: req.body.name,
    email: req.body.email,
    password: req.body.password,
    passwordConfirm: req.body.passwordConfirm,
    passwordChangedat: req.body.passwordChangedat,
    role: req.body.role,
  });

  createtoken(newuser, 201, res);

  // Send welcome email in background — don't await or throw
  new Email(newuser, `${req.protocol}://${req.get('host')}/me`)
    .sendWelcome()
    .then(() => console.log('Welcome email sent'))
    .catch((err) =>
      console.error(
        'Welcome email failed:',
        err && err.message ? err.message : err,
      ),
    );
});

///////////////////// LOG IN //////////////////////

exports.login = catchAsync(async (req, res, next) => {
  // 1 verifyi si il existe email and password
  const { email, password } = req.body;
  //console.log('email :', email);
  //console.log('password : ', password);

  if (!email || !password) {
    return next(new AppError('enter your password and your email', 400));
  }
  //console.log('Email reçu:', email);

  // 2 verifyi id user yexister ou ida mdps shih
  const newuser = await User.findOne({ email }).select('+password');
  // console.log(newuser);

  if (!newuser || !(await newuser.checkpassword(password, newuser.password))) {
    return next(new AppError('user or password incorrect', 401));
  }

  //3 login
  createtoken(newuser, 200, res);
});

exports.protect = catchAsync(async (req, res, next) => {
  // 1 recuperer token ou verifier ida yexister
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    // console.log(req.headers.authorization);
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies.jwt) {
    token = req.cookies.jwt;
  }
  //console.log(token);
  //console.log(token);
  if (!token) {
    return next(new AppError('you are not log in ', 401));
  }

  // 2 verificatio token
  const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);
  //console.log(decoded);

  //3 check if user yexister
  const Currentuser = await User.findById(decoded.id);
  if (!Currentuser) {
    return next(new AppError('User not existe anymore ', 401));
  }

  //4 Check if user change password
  if (Currentuser.ChangePasswordAfter(decoded.iat)) {
    console.log('recently changed password');
    return next(new AppError('recently changed password', 401));
  }

  req.user = Currentuser;
  res.locals.user = Currentuser;
  next();
});

exports.Isloggedin = async (req, res, next) => {
  // 1 recuperer token ou verifier ida yexister
  try {
    if (req.cookies.jwt) {
      // 2 verificatio token

      const decoded = await promisify(jwt.verify)(
        req.cookies.jwt,
        process.env.JWT_SECRET,
      );
      //console.log(decoded);

      //3 check if user yexister
      const Currentuser = await User.findById(decoded.id);
      if (!Currentuser) {
        return next();
      }

      //4 Check if user change password
      if (Currentuser.ChangePasswordAfter(decoded.iat)) {
        return next();
      }
      res.locals.user = Currentuser;
      req.user = Currentuser;
      return next();
    }
  } catch (err) {
    return next();
  }

  next();
};

exports.logout = async (req, res) => {
  res.cookie('jwt', 'log out', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });
  res.status(200).json({
    status: 'success',
  });
};

exports.restrictTo =
  (...roles) =>
  (req, res, next) => {
    // console.log(req.user);
    if (!roles.includes(req.user.role)) {
      return next(new AppError('you dont have permission ', 403));
    }
    next();
  };

exports.forgotpassword = catchAsync(async (req, res, next) => {
  //1 get user based a post email
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return next(new AppError('there is no email foud ', 404));
  }

  // 2 generate random reset token
  const resetToken = user.passwordtoken();
  await user.save({ validateBeforeSave: false });

  //3 send email

  try {
    const resetURl = `${req.protocol}://${req.get('host')}/api/v1/users/resetpassword/${resetToken}`;
    await new Email(user, resetURl).resetpassword();
    res.status(200).json({
      status: 'succes',
      message: resetToken,
    });
  } catch (err) {
    user.passwordRestToken = undefined;
    user.passwordRestExpires = undefined;
    await user.save({ validateBeforeSave: false });
    console.log(err);
    return next(new AppError('erreur to send email try again later', 500));
  }
});

exports.resetpassword = catchAsync(async (req, res, next) => {
  //const user = User.findOne();
  //console.log(req.params);
  const hashedtoken = crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');

  const user = await User.findOne({
    passwordRestToken: hashedtoken,
    passwordRestExpires: { $gt: Date.now() },
  });

  if (!user) {
    return next(new AppError('token nexiste pas', 404));
  }
  user.password = req.body.password;
  user.passwordConfirm = req.body.passwordConfirm;
  user.passwordRestToken = undefined;
  user.passwordRestExpires = undefined;
  await user.save();

  //3 update change password

  //4
  const token = signToken(user._id);
  /* jwt.sign({ id: user._id }, process.env., {
      expiresIn: process.env.jwt_expire,
    }); */
  res.status(200).json({
    message: 'succsees',
    token,
  });
});

exports.updatepassword = catchAsync(async (req, res, next) => {
  const { currentpassword, newpassword, confirmnewpassword } = req.body;

  if (!currentpassword || !newpassword || !confirmnewpassword) {
    return next(
      new AppError(
        'please entrer toute les info (email ,currentpassword , newpassword and confirmnewpassword ',
        404,
      ),
    );
  }

  const user = await User.findById(req.user.id).select('+password');
  // console.log(user);
  // Check ida kayen user b hdaak email

  if (!user) {
    return next(new AppError('compte hada mayexistich', 404));
  }

  //check ida mdps correct
  if (
    !(await user.checkpassword(currentpassword, user.password)) ||
    !user.password
  ) {
    return next(new AppError('mdps incorrect try again ', 404));
  }

  if (newpassword !== confirmnewpassword) {
    return next(
      new AppError('newpassword is not same with confirmnwespassword'),
    );
  }

  if (newpassword === currentpassword) {
    return next(new AppError('new password is same with current'));
  }

  //update password
  user.password = newpassword;
  user.passwordConfirm = confirmnewpassword;

  await user.save();

  // login a nebe3to token
  createtoken(user, 200, res);
});
