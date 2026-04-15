import mongoose from "mongoose";
import { User } from "@models";
import { env } from "@configs";
import { logger } from "@utils";

const seedAdmin = async (): Promise<void> => {
  try {
    await mongoose.connect(env.MONGO_URI);
    logger.info("MongoDB connected");

    await User.deleteMany({ role: "admin" });

    await new User({
      name: "Admin",
      email: "admin@taskboard.com",
      password: "admin123",
      role: "admin",
    }).save();

    logger.info("Admin user created successfully");
    logger.info("   Email: admin@taskboard.com");
    logger.info("   Password: admin123");
    process.exit(0);
  } catch (error) {
    logger.error("Seed failed", { error });
    process.exit(1);
  }
};

seedAdmin();
