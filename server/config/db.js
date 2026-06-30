import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/lifesync';
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 3000
    });
    console.log(`MongoDB Connected: ${conn.connection.host} ✅`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    if (process.env.NODE_ENV === 'production' && process.env.FAIL_ON_DB_ERROR === 'true') {
      process.exit(1);
    } else {
      console.log('⚠️ Running in Mongoose Fallback Memory Mode for live demo environment');
    }
  }
};
