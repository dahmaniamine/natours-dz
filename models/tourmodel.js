const mongoose = require('mongoose');
const slugify = require('slugify');
const { validate } = require('./usermodel');
//const User = require('./usermodel');

const TourSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'obliger le nom'],
      validate: {
        validator: function (val) {
          return /^[A-Za-z\s]+$/.test(val);
        },
        message: 'Name must only contain letters and spaces',
      },
      //unique: true,
    },
    price: {
      type: Number,
      required: [true, 'tour must have a price'],
      validate: {
        validator: function (val) {
          return val >= 0;
        },
        message: 'Price must be a positive number',
      },
    },
    duration: {
      type: Number,
      required: [true, 'tour must have a duartion'],
      validate: {
        validator: function (val) {
          return val > 0;
        },
        message: 'Duration must be a positive number',
      },
    },
    maxGroupSize: {
      type: Number,
      required: [true, 'tour must have a maxgroupe'],
      validate: {
        validator: function (val) {
          return val > 0;
        },
        message: 'Max group size must be a positive number',
      },
    },
    ratingsAverage: {
      type: Number,
      default: 4.5,
      set: (val) => Math.round(val * 10) / 10,
      validate: {
        validator: function (val) {
          return val >= 1 && val <= 5;
        },
        message: 'Rating must be between 1 and 5',
      },
      // required: [true, 'tour must have a rating'],
    },
    ratingsQuantity: {
      type: Number,
      default: 1,
      validate: {
        validator: function (val) {
          return val >= 0;
        },
        message: 'Quantity must be a positive number',
      },
      // required: [true, 'tour must have a quantity'],
    },
    difficulty: {
      type: String,
      validate: {
        validator: function (val) {
          return ['easy', 'medium', 'difficult'].includes(val);
        },
        message: 'Difficulty must be either easy, medium, or difficult',
      },
    },
    slug: String,
    summary: {
      type: String,
      required: [true, 'tour must have a summary'],
      validate: {
        validator: function (val) {
          return /^[A-Za-z\s,.'-]+$/.test(val);
        },
        message: 'Summary must only contain letters and spaces',
      },
    },
    description: {
      type: String,
      required: [true, 'tour must have a description'],
      validate: {
        validator: function (val) {
          return /^[A-Za-z\s,.'-]+$/.test(val);
        },
        message: 'Description must only contain letters and spaces',
      },
    },

    imageCover: {
      type: String,
      validate: {
        validator: function (val) {
          return typeof val === 'string' && val.trim() !== '';
        },
        message: 'Image cover must be a non-empty string',
      },
      // required: [true, 'tour must have a description'],
    },

    images: [String],
    createdat: {
      type: Date,
      default: Date.now(),
      select: false,
      validate:{
        validator: function(val){
          return val <= Date.now();
        }
      }
    },
    startDates: [Date],
    secretTour: {
      type: Boolean,
      default: false,
    validate: {
      validator: function (val) {
        return typeof val === 'boolean';
      },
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
