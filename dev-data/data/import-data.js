const mongoose = require('mongoose');
const dotenv = require('dotenv');

const fs = require('fs');
const Tour = require('../../models/tourmodel');
const User = require('../../models/usermodel');
const Review = require('../../models/reviewmodel');

dotenv.config({ path: './config.env' });

//console.log(process.env);

mongoose.connect(process.env.DATABASE_LOCAL, {}).then(() => {
  // console.log(con.connections);
  console.log('connection succses');
});

const tours = JSON.parse(fs.readFileSync(`${__dirname}/tours.json`, 'utf-8'));
const toursdz = JSON.parse(
  fs.readFileSync(`${__dirname}/tours-DZ.json`, 'utf-8'),
);

const users = JSON.parse(fs.readFileSync(`${__dirname}/users.json`, 'utf-8'));
const reviews = JSON.parse(
  fs.readFileSync(`${__dirname}/reviewdz.json`, 'utf-8'),
);

//Import data
const importData = async () => {
  try {
    //  await Tour.create(toursdz);
    // await User.create(users, { validateBeforeSave: false });
    await Review.create(reviews);
    console.log('data imported succefuly');
  } catch (err) {
    console.log(err);
  }
  process.exit();
};

// delete data
const deletdata = async () => {
  try {
    //await Tour.deleteMany();
    await Review.deleteMany();
    // await User.deleteMany();
    console.log('data tsuprimate ');
  } catch (err) {
    console.log(err);
  }
  process.exit();
};

const FINDATA = async () => {
  try {
    const tour = await Tour.find();
    console.log(tour);
  } catch (err) {
    console.log(err);
  }
  process.exit();
};

console.log(process.argv);
if (process.argv[2] === '--import') {
  importData();
} else if (process.argv[2] === '--delete') {
  deletdata();
} else if (process.argv[2] === '--find') {
  FINDATA();
}
