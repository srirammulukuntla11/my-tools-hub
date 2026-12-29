import mongoose from 'mongoose';

/**
 * Connect to MongoDB using the configured MONGODB_URI.
 * Fails fast if the URI is missing or connection cannot be established.
 */
export async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not configured.');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  return mongoose.connection;
}
