import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

// dbName works for every kind of connection string, including Atlas strings
// that end with "?retryWrites=true" (adding "/flasher" to those would break them).
const connectDB = async () => {
  const connectionInstance = await mongoose.connect(process.env.MONGODB_URI, { dbName: DB_NAME });
  console.log(`MongoDB connected. DB host: ${connectionInstance.connection.host}`);
};

export default connectDB;
