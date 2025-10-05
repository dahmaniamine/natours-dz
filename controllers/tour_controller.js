const Tour = require('../models/tourmodel');
const multer = require('multer');
const sharp = require('sharp');
const factory = require('../controllers/factorymodel');
const catchAsync = require('../utiles/catchAsync');
const AppError = require('../utiles/appError');
const cloudinary = require('../utiles/cloudinary');

// --- MULTER MEMORY STORAGE ---
const multerStorage = multer.memoryStorage();

const multerFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image')) cb(null, true);
  else cb(new AppError('Only images are allowed!'), false);
};

const upload = multer({
  storage: multerStorage,
  fileFilter: multerFilter,
});

exports.uploadTourImages = upload.fields([
  { name: 'imageCover', maxCount: 1 },
  { name: 'images', maxCount: 3 },
]);

exports.resizeTourimages = catchAsync(async (req, res, next) => {
  if (!req.files) return next();

  // ---- COVER ----
  if (req.files.imageCover) {
    const buffer = await sharp(req.files.imageCover[0].buffer)
      .resize(2000, 1333)
      .toFormat('jpeg')
      .jpeg({ quality: 90 })
      .toBuffer();

    await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'natours/tours',
          public_id: `tour-${req.params.id}-cover-${Date.now()}`,
          resource_type: 'image',
        },
        (error, result) => {
          if (error) return reject(error);
          req.body.imageCover = result.secure_url;
          resolve();
        },
      );
      stream.end(buffer);
    });
  }

  // ---- IMAGES ----
  if (req.files.images) {
    req.body.images = [];

    await Promise.all(
      req.files.images.map(async (file, i) => {
        const buffer = await sharp(file.buffer)
          .resize(2000, 1333)
          .toFormat('jpeg')
          .jpeg({ quality: 90 })
          .toBuffer();

        await new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            {
              folder: 'natours/tours',
              public_id: `tour-${req.params.id}-${i + 1}-${Date.now()}`,
              resource_type: 'image',
            },
            (error, result) => {
              if (error) return reject(error);
              req.body.images.push(result.secure_url);
              resolve();
            },
          );
          console.log('Uploading to Cloudinary...');
          stream.end(buffer);
        });
      }),
    );
  }

  next();
});

exports.getmap = catchAsync(async (req, res, next) => {
  const { distance, latlang, unit } = req.params;
  // console.log(distance, latlang, unit);

  if (!latlang) {
    return next(
      new AppError('Please provide latlng in the format lat,lng', 400),
    );
  }

  const [lat, lng] = latlang.split(',');
  if (!lat || !lng) {
    return next(
      new AppError('Please provide both latitude and longitude', 400),
    );
  }

  const radius = unit === 'ml' ? distance / 3963.2 : distance / 6378.1;

  const tours = await Tour.find({
    startLocation: {
      $geoWithin: {
        $centerSphere: [[lng, lat], radius], // lng en premier !
      },
    },
  });

  res.status(200).json({
    message: 'success',
    number: tours.length,
    data: {
      tours,
    },
  });
});

exports.getDistance = catchAsync(async (req, res, next) => {
  const { latlang, unit } = req.params;

  if (!latlang) {
    return next(
      new AppError('Please provide latlng in the format lat,lng', 400),
    );
  }

  const [lat, lng] = latlang.split(',');
  if (!lat || !lng) {
    return next(
      new AppError('Please provide both latitude and longitude', 400),
    );
  }

  //const radius = unit === 'ml' ? 0.000621371 : 0.001;

  const tours = await Tour.aggregate([
    {
      $geoNear: {
        near: {
          type: 'Point',
          coordinates: [lng * 1, lat * 1],
        },
        distanceField: 'distance',
        distanceMultiplier: unit === 'ml' ? 0.000621371 : 0.001,
        spherical: true,
        key: 'startLocation',
      },
    },
    {
      $project: {
        distance: 1,
        name: 1,
      },
    },
  ]);

  res.status(200).json({
    message: 'success',
    data: {
      tours,
    },
  });
});

exports.getCheap = async (req, res, next) => {
  req.query.page = '3';
  req.query.limit = '4';
  req.query.fields = 'price,duration';
  req.query.sort = 'duration';
  next();
};

exports.get_tours = factory.getall(Tour);
exports.createTour = factory.createone(Tour);
exports.get_tour = factory.getone(Tour, { path: 'reviews' });
exports.update_tours = factory.updateone(Tour);
exports.delete_tour = factory.deleteone(Tour);

exports.getStat = catchAsync(async (req, res) => {
  const stats = await Tour.aggregate([
    {
      $match: { ratingsAverage: { $gte: 4.5 } },
    },
    {
      $group: {
        _id: '$difficulty',
        num: { $sum: 1 },
        avgRating: { $avg: '$ratingsAverage' },
        avgprice: { $avg: '$price' },
        maxprice: { $max: '$price' },
        minprice: { $min: '$price' },
      },
    },
    {
      $sort: { avgprice: 1 },
    },
    {
      $match: { avgprice: { $gte: 1000 } },
    },
  ]);
  // console.log(req.params);
  res.status(200).json({
    status: 'succes',
    data: stats,
  });
});

exports.getmonthly = catchAsync(async (req, res) => {
  const year = req.params.year * 1;
  const plan = await Tour.aggregate([
    {
      $unwind: '$startDates',
    },
    {
      $match: {
        startDates: {
          $gte: new Date(`${year}-01-01`),
          $lte: new Date(`${year}-12-31`),
        },
      },
    },
    {
      $group: {
        _id: { $month: '$startDates' },
        // _id: null,
        numTours: { $sum: 1 },
        Tours: { $push: '$name' },
      },
    },
    {
      $addFields: { month: '$_id' }, // ✅ correction ici
    },
    {
      $project: {
        _id: 0,
      },
    },
    {
      $sort: { month: -1 },
    },
  ]);

  res.status(200).json({
    status: 'success', // ✅ petit fix sur "success"
    data: plan, // ✅ renvoie bien le résultat de l'agrégation
  });
});

/*
exports.getmonthly = async (req, res) => {
  try {
    const year = req.params.year * 1;
    const plan = await Tour.aggregate([
      {
        $unwind: '$startDates',
      },
      {
        $match: {
          startDates: {
            $gte: new Date(`${year}-01-01`),
            $lte: new Date(`${year}-12-31`),
          },
        },
      },
      {
        $group: {
          _id: { $month: '$startDates' },
          numTours: { $sum: 1 },
          Tours: { $push: '$name' },
        },
      },
      {
        $addFields: { month: '$_id' },
      },
      {
        $project: {
          _id: 0,
        },
      },
      {
        $sort: { month: 1 },
      },
    ]);

    res.status(200).json({
      status: 'succes',
      data: plan,
    });
  } catch (err) {
    res.status(400).json({
      status: 'failed',
      message: err,
    });
  }
};
/*
exports.checkID = (req, res, next) => {
  if (req.params.id * 1 > tours.length) {
    return res.status(404).json({
      status: 'fail',
      message: 'invalid id',
    });
  }
  next();
};
*/

/*
exports.BodyCcheck = (req, res, next) => {
  if (!req.body.name || !req.body.price) {
    return res.status(400).json({
      message: 'invalid name or price',
    });
  }
  next();
};
*/
