const mongoose = require('mongoose');
const slugify = require('slugify');
//const User = require('./usermodel');

const TourSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'obliger le nom'],
      //unique: true,
    },
    price: {
      type: Number,
      required: [true, 'tour must have a price'],
    },
    duration: {
      type: Number,
      required: [true, 'tour must have a duartion'],
    },
    maxGroupSize: {
      type: Number,
      required: [true, 'tour must have a maxgroupe'],
    },
    ratingsAverage: {
      type: Number,
      default: 4.5,
      set: (val) => Math.round(val * 10) / 10,
      // required: [true, 'tour must have a rating'],
    },
    ratingsQuantity: {
      type: Number,
      default: 1,
      // required: [true, 'tour must have a quantity'],
    },
    difficulty: {
      type: String,
      //  required: [true, 'tour must have a description'],
    },
    slug: String,
    summary: {
      type: String,
      required: [true, 'tour must have a summary'],
    },
    description: {
      type: String,
      required: [true, 'tour must have a description'],
    },

    imageCover: {
      type: String,
      // required: [true, 'tour must have a description'],
    },

    images: [String],
    createdat: {
      type: Date,
      default: Date.now(),
      select: false,
    },
    startDates: [Date],
    secretTour: {
      type: Boolean,
      default: false,
    },
    /*
    startLocation: {
      type: {
        type: String,
        default: 'Point',
        enum: ['Point'],
      },
      coordinates: [Number],
      adresse: String,
      description: String,
    },
    */
    locations: [
      {
        type: {
          type: String,
          default: 'Point',
          enum: ['Point'],
        },
        coordinates: [Number],
        adresse: String,
        description: String,
        day: Number,
      },
    ],
    guides: [
      {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
      },
    ],
  },

  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

TourSchema.index({ price: 1, ratingsAverage: -1 });
TourSchema.index({ startLocation: '2dsphere' });
/*
TourSchema.pre('aggregate', function (next) {
  this.pipeline().unshift({ $match: { price: { $gte: 1500 } } });
  //console.log(this.pipeline());
  next();
});
*/
TourSchema.pre('save', function (next) {
  this.slug = slugify(this.name, { lower: true });
  next();
});

TourSchema.virtual('reviews', {
  ref: 'Review',
  foreignField: 'tour',
  localField: '_id',
});

TourSchema.pre(/^find/, function (next) {
  this.populate({
    path: 'guides',
    select: '-__v -passwordChangedat -passwordRestExpires -passwordRestToken',
  });
  next();
});
/*
TourSchema.pre('save', async function (next) {
  const guidepromise = this.guides.map(async (id) => await User.findById(id));
  this.guides = await Promise.all(guidepromise);
  next();
});
*/

const Tour = mongoose.model('Tour', TourSchema);
module.exports = Tour;
