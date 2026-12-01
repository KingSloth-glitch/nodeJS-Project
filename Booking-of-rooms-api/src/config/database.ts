import moongose from 'mongoose';

export async function connectDB() {
  try {
    const connection = await moongose.connect(process.env.MONGODB_URI!);

    console.log(`MongoDB connected: ${connection.connection.host}`);
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    process.exit(1);
  }
}
