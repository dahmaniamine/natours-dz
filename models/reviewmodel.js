const mongoose = require('mongoose');
const Tour = require('./tourmodel');

const reviewschema = new mongoose.Schema({
  review: {
    type: String,
    required: [true, 'you have to enter a review'],
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    required: [true, 'review must have rating'],
  },
  createdateat: {
    type: Date,
    default: Date.now,
  },
  tour: {
    type: mongoose.Schema.ObjectId,
    ref: 'Tour',
    required: [true, 'review must have tour'],
  },
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'review must have user'],
  },
});

reviewschema.pre(/^find/, function (next) {
  this.populate({
    path: 'user',
    select: 'name photo',
  });
  next();
});
reviewschema.index({ user: 1, tour: 1 }, { unique: false });

reviewschema.statics.calcAvg = async function (tourid) {
  //console.log(tourid);
  const stat = await this.aggregate([
    {
      $match: { tour: tourid },
    },

    {
      $group: {
        _id: '$tour',
        nrating: { $sum: 1 },
        avgRating: { $avg: '$rating' },
      },
    },
  ]);

  //console.log(stat);
  if (stat.length > 0) {
    await Tour.findByIdAndUpdate(tourid, {
      ratingsAverage: stat[0].avgRating,
      ratingsQuantity: stat[0].nrating,
    });
  } else {
    await Tour.findByIdAndUpdate(tourid, {
      ratingsAverage: 4.5,
      ratingsQuantity: 1,
    });
  }
};

reviewschema.post('save', function () {
  // this points to cuurent review
  // this.constructor f plast Review.calcavg
  this.constructor.calcAvg(this.tour);
});

/** ndiro pre avant ma tengistra apres obliger naplikouha fi post this.r yedi cuurent review ki ndirou this.r.tour neb3tou only tour */
reviewschema.pre(/^findOneAnd/, async function (next) {
  this.r = await this.findOne();
  //console.log(this.r);
  next();
});

reviewschema.post(/^findOneAnd/, async function () {
  if (this.r) {
    // console.log('Document avant modification:', this.r);
    await this.r.constructor.calcAvg(this.r.tour);
    //  console.log('Statistiques mises à jour pour le tour:', this.r.tour);
  }
});

const Review = mongoose.model('Review', reviewschema);
module.exports = Review;
