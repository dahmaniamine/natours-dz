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
/*
mongoose
  .connect(dbUri)
  .then(() => console.log('DB connection success'))
  .catch((err) => {
    console.error('Mongo connection error:', err);
    process.exit(1);
  });
  */
mongoose
  .connect(dbUri, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('DB connection success');
    console.log('Mongoose DB name:', mongoose.connection.name);
    console.log('Mongoose readyState:', mongoose.connection.readyState);
    // show host(s)
    if (
      mongoose.connection.client &&
      mongoose.connection.client.s &&
      mongoose.connection.client.s.hosts
    ) {
      console.log('Connected hosts:', mongoose.connection.client.s.hosts);
    } else if (mongoose.connection.host) {
      console.log('Connected host:', mongoose.connection.host);
    }

    const names = await mongoose.connection.db.listCollections().toArray();
    console.log(
      'Collections on server (listCollections):',
      names.map((n) => n.name),
    );
    // sample query for a known collection name (adjust if your collection is 'tours' or 'users')
    try {
      const sample = await mongoose.connection.db.collection('tours').findOne();
      console.log(
        'Sample document from "tours":',
        sample ? 'found' : 'no documents',
      );
    } catch (err) {
      console.log(
        'Error querying "tours" collection (may not exist):',
        err.message,
      );
    }
  })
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
