const sharp = require('sharp');
const User = require('../models/usermodel');
const factory = require('../controllers/factorymodel');
const multer = require('multer');
const catchAsync = require('../utiles/catchAsync');
const AppError = require('../utiles/appError');
const cloudinary = require('../utiles/cloudinary');

//===================== MULTER CONFIG =====================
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

//===================== RESIZE + CLOUDINARY UPLOAD =====================
exports.resizephoto = async (req, res, next) => {
  if (!req.file) return next();

  const targetUserId = req.params.id || req.user.id;

  // Redimensionner dans Sharp (en mémoire)
  const buffer = await sharp(req.file.buffer)
    .resize(500, 500)
    .toFormat('jpeg')
    .jpeg({ quality: 90 })
    .toBuffer();

  // Upload vers Cloudinary
  try {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'natours/users',
          public_id: `user-${targetUserId}-${Date.now()}`,
          resource_type: 'image',
        },
        (error, uploadResult) => {
          if (error) return reject(error);
          resolve(uploadResult);
        },
      );
      stream.end(buffer);
    });

    req.body.photo = result.secure_url; // 🔥 URL Cloudinary
    next();
  } catch (err) {
    console.error('Erreur Cloudinary:', err);
    next(err);
  }
};

//===================== FONCTIONS UTILES =====================
const filtreobj = (obj, ...allowedField) => {
  const newobj = {};
  Object.keys(obj).forEach((el) => {
    if (allowedField.includes(el)) newobj[el] = obj[el];
  });
  return newobj;
};

//===================== CRUD HANDLERS =====================
exports.get_users = factory.getall(User);
exports.get_user = factory.getone(User);
exports.delete_users = factory.deleteone(User);
exports.update_users = factory.updateone(User);

//===================== USER SELF ACTIONS =====================
exports.getMe = (req, res, next) => {
  req.params.id = req.user.id;
  next();
};

exports.updateMe = catchAsync(async (req, res, next) => {
  if (req.body.password || req.body.passwordConfirm) {
    return next(new AppError('enter your name or email', 400));
  }

  const filtrebody = filtreobj(req.body, 'email', 'name');
  if (req.file) filtrebody.photo = req.body.photo; // ✅ utilise URL Cloudinary

  const user = await User.findByIdAndUpdate(req.user.id, filtrebody, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    status: 'success',
    message: user,
  });
});

exports.deleteMe = catchAsync(async (req, res, next) => {
  await User.findByIdAndUpdate(req.user.id, { active: false });

  res.status(204).json({
    status: 'success',
  });
});
