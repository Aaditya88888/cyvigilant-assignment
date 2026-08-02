import mongoose from "mongoose";
import dns from "dns";

import { ENV } from "./env.js";

// Set custom DNS resolvers (Google DNS) to prevent querySrv ECONNREFUSED on local network DNS
dns.setServers(["8.8.8.8", "8.8.4.4"]);

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(ENV.DB_URL);
    console.log("Connected to mongodb", conn.connection.host);
  } catch (error) {
    console.log("Error connecting to mongodb", error);
    process.exit(1);
  }
};

