import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";

import { app } from "./app.js";

const PORT = process.env.PORT || 8000;

const connectDB = async () => {
  try {
    const connection = await mongoose.connect(process.env.MONGODB_URI);

    console.log(`MongoDB connected: ${connection.connection.host}`);

    app.listen(PORT, () => {
      console.log(`JobPilot AI server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

connectDB();
