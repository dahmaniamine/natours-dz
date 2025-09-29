const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: './config.env' });

process.on('uncaughtException', (err) => {
  console.log('uncaughtException! Shutting down...');
  console.log(err.name, err.message);
  process.exit(1);
});

const app = require('./app');

// get DB URI safely
const dbUri = process.env.DATABASE;
if (!dbUri) {
  console.error(
    'FATAL: No database connection string found. Set DATABASE or DATABASE_LOCAL in env (config.env).',
  );
  process.exit(1);
}

mongoose
  .connect(dbUri)
  .then(() => console.log('DB connection success'))
  .catch((err) => {
    console.error('Mongo connection error:', err);
    process.exit(1);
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
