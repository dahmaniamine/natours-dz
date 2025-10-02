const crypto = require('crypto');
const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'User must have a name'],
    validate:{
      validator: function (val) {
        return /^[A-Za-z\s]+$/.test(val);
      },
      message: 'Name must only contain letters and spaces',
    },
  },
  email: {
    type: String,
    required: [true, 'User must have a email'],
    lowercase: true,
    unique: true,
    trim: true,
    validate: [validator.isEmail, 'Please provid a valid email'],
  },
  photo: {
    type: String,
    default: 'default.jpg',
    validate: {
      validator: function (val) {
        return typeof val === 'string' && val.trim() !== '';
      },
      message: 'Photo must be a non-empty string',

    }
  },
  password: {
    type: String,
    required: [true, 'User must have a password'],
    minlength: 8,
    select: false,
  },
  passwordConfirm: {
    type: String,
    required: [true, 'User must confirm password'],
    minlength: 8,
    validate: {
      // work on create and save
      validator: function (el) {
        return el === this.password;
      },
      message: 'Passwords are not the same!',
    },
  },
  role: {
    type: String,
    enum: ['admin', 'user', 'lead-guide', 'guide'],
    default: 'user',
  },
  passwordChangedat: Date,
  passwordRestToken: String,
  passwordRestExpires: Date,
  active: {
    type: Boolean,
    default: true,
    select: false,
  },
});

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  this.password = await bcrypt.hash(this.password, 10);

  this.passwordConfirm = undefined;
});

UserSchema.pre('save', function (next) {
  if (!this.isModified('password') || this.isNew) {
    return next();
  }

  this.passwordChangedat = Date.now() - 1000;
  next();
});

UserSchema.pre(/^find/, function (next) {
  this.find({ active: { $ne: false } });
  next();
});

UserSchema.methods.checkpassword = async function (
  candidatePassword,
  userpassword,
) {
  return await bcrypt.compare(candidatePassword, userpassword);
};

UserSchema.methods.ChangePasswordAfter = function (JWTtime) {
  if (this.passwordChangedat) {
    const ChangedTime = parseInt(this.passwordChangedat.getTime() / 1000, 10);

    console.log(ChangedTime, JWTtime);
    return JWTtime < ChangedTime;
  }
  //false mean not changed
  return false;
};

UserSchema.methods.passwordtoken = function () {
  const resetToken = crypto.randomBytes(32).toString('hex');

  this.passwordRestToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  this.passwordRestExpires = Date.now() + 10 * 60 * 1000;

  return resetToken;
};

const User = mongoose.model('User', UserSchema);
module.exports = User;
