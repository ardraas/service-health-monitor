require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');

const uri = process.env.MONGO_URI_TEST;

exports.connect = async () => {
  if (!uri) throw new Error('MONGO_URI_TEST is not set in .env');
  if (uri === process.env.MONGO_URI) {
    throw new Error('MONGO_URI_TEST must be different from MONGO_URI');
  }
  await mongoose.connect(uri);
};

exports.clear = async () => {
  const { collections } = mongoose.connection;
  for (const name in collections) {
    await collections[name].deleteMany({});
  }
};

exports.disconnect = async () => {
  await mongoose.connection.close();
};