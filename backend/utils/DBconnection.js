import mongoose from "mongoose";

const dbconnect = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected and host name is : ${mongoose.connection.host}`);
  } catch (error) {
    console.error("Error connecting to database:", error.message);
    throw error;
  }
};

export default dbconnect;
