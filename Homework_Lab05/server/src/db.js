import mongoose from 'mongoose';

// Mongoose 8: connect trả Promise, không dùng callback hay useNewUrlParser.
export async function connectDb(uri) {
  if (!uri) throw new Error('Thiếu MONGODB_URI. Copy .env.example thành .env ở folder cha.');
  await mongoose.connect(uri);
  return mongoose.connection;
}
