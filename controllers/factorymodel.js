const catchAsync = require('../utiles/catchAsync');
const AppError = require('../utiles/appError');
const ApiFeatures = require('../utiles/api');

exports.getall = (model) =>
  catchAsync(async (req, res) => {
    // (hack)
    let filter = {};
    if (req.params.tourId) filter = { tour: req.params.tourId };

    const feature = new ApiFeatures(model.find(filter), req.query)
      .filtre()
      .sort()
      .limit()
      .paginate();
    // Execute query
    const doc = await feature.query;

    res.status(200).json({
      result: doc.length,
      message: 'haylik la liste',
      data: doc,
    });
  });

exports.createone = (model) =>
  catchAsync(async (req, res, next) => {
    const data = await model.create(req.body);
    console.log(data);
    if (!data) {
      return next(new AppError('erreur to create ', 404));
    }

    res.status(200).json({
      status: 'success',
      data,
    });
  });

exports.deleteone = (model) =>
  catchAsync(async (req, res, next) => {
    const doc = await model.findByIdAndDelete(req.params.id);
    if (!doc) {
      return next(new AppError('no id found', 404));
    }
    res.status(200).json({
      status: 'success',
    });
  });

exports.getone = (model, pop) =>
  catchAsync(async (req, res, next) => {
    let query = model.findById(req.params.id);
    console.log(query);
    if (pop) query = query.populate(pop);
    const doc = await query;
    if (!doc) {
      return next(new AppError('no id found', 404));
    }
    res.status(200).json({
      status: 'succees',
      doc,
    });
  });

exports.updateone = (model) =>
  catchAsync(async (req, res, next) => {
    if (req.body.locations && typeof req.body.locations === 'string') {
      req.body.locations = JSON.parse(req.body.locations);
    }
    const doc = await model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      upsert: false,
    });
    // console.log(doc);
    if (!doc) {
      return next(new AppError('no id found', 404));
    }
    res.status(200).json({
      status: 'success',
      doc,
    });
  });

exports.deleteall = (model) =>
  catchAsync(async (req, res, next) => {
    const doc = await model.deleteMany();
    if (!doc) {
      return next(new AppError('no id found', 404));
    }
    res.status(200).json({
      status: 'success',
    });
  });
