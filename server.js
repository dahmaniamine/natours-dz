const mongoose = require('mongoose');
const dotenv = require('dotenv');

process.on('uncaughtException', (err) => {
  console.log('uncaughtException! Shutting down...');
  console.log(err.name, err.message);
  process.exit(1);
});

const app = require('./app');

dotenv.config({ path: './config.env' });

//console.log(process.env);

mongoose
  .connect(
    //process.env.DATABASE , {
    process.env.DATABASE_LOCAL,
  )
  .then(() => {
    // console.log(con.connections);
    console.log('DB connection succses');
  });

const port = 3000 || process.env.Port;
const server = app.listen(port, () => {
  console.log(`App runing at port ${port}`);
});

process.on('unhandledRejection', (err) => {
  console.log('UNHANDLED REJECTION!');
  console.log(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});
