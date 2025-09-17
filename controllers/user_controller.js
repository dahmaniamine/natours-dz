//const express = require('express');

const User = require('../models/usermodel');
const factory = require('../controllers/factorymodel');
const multer = require('multer');
const sharp = require('sharp');
const catchAsync = require('../utiles/catchAsync');
const AppError = require('../utiles/appError');
/*
const multerStorage = multer.diskStorage({
  // cb kima next
  // cb (lawla ida errerur )
  destination: (req, file, cb) => {
    cb(null, 'public/img/users');
  },
  filename: (req, file, cb) => {
    const ext = file.mimetype.split('/')[1];
    cb(null, `user-${req.user.id}.${ext}`);
  },
});
*/
const multerStorage = multer.memoryStorage();

const multerFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image')) {
    cb(null, true);
  } else {
    cb(new AppError('only images can uploid ! try again with images'), false);
  }
};

const upload = multer({
  storage: multerStorage,
  fileFilter: multerFilter,
});

exports.uploaduserphoto = upload.single('photo');

exports.resizephoto = async (req, res, next) => {
  if (!req.file) return next();
  const targetUserId = req.params.id || req.user.id;
  req.file.filename = `user-${targetUserId}-${Date.now()}.jpg`;
  await sharp(req.file.buffer)
    .resize(500, 500)
    .toFormat('jpeg')
    .jpeg({ quality: 90 })
    .toFile(`public/img/users/${req.file.filename}`);

  req.body.photo = req.file.filename;
  next();
};

const filtreobj = (obj, ...allowedField) => {
  const newobj = {};
  Object.keys(obj).forEach((el) => {
    if (allowedField.includes(el)) newobj[el] = obj[el];
  });
  return newobj;
};

exports.get_users = factory.getall(User);
exports.get_user = factory.getone(User);
exports.delete_users = factory.deleteone(User);
exports.update_users = factory.updateone(User);

exports.getMe = (req, res, next) => {
  req.params.id = req.user.id;
  next();
};
exports.updateMe = catchAsync(async (req, res, next) => {
  if (req.body.password || req.body.passwordConfirm) {
    return next(new AppError('enter your name or email', 400));
  }
  const filtrebody = filtreobj(req.body, 'email', 'name');
  if (req.file) filtrebody.photo = req.file.filename;
  const user = await User.findByIdAndUpdate(req.user.id, filtrebody, {
    new: true,
    runValidators: true,
  });

  //console.log(req.file);
  //console.log(req.body);

  res.status(200).json({
    status: 'success',
    message: user,
  });
});

exports.deleteMe = catchAsync(async (req, res, next) => {
  await User.findByIdAndUpdate(req.user.id, { active: false });

  res.status(204).json({
    status: 'succees',
  });
});
