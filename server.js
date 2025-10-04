const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: './config.env' });

process.on('uncaughtException', (err) => {
  console.log('uncaughtException! Shutting down...');
  console.log(err.name, err.message);
  process.exit(1);
});

const app = require('./app');

// Validate required env vars (add other keys your app needs)
const required = ['DATABASE', 'JWT_SECRET', 'EMAIL_FROM'];
required.forEach((k) => {
  if (!process.env[k]) {
    console.warn(`Warning: env var ${k} is not set (may cause runtime errors)`);
  }
});

// get DB URI safely
const dbUri = process.env.DATABASE_LOCAL;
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

const port = process.env.PORT || 3000;
const server = app.listen(port, () => {
  console.log(`App running at port ${port}`);
});

process.on('unhandledRejection', (err) => {
  console.log('UNHANDLED REJECTION!');
  console.log(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});

// optional SIGTERM handler for Heroku restarts
process.on('SIGTERM', () => {
  console.log('SIGTERM received: closing server');
  server.close(() => console.log('Server closed'));
});
